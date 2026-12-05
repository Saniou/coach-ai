// Fetch a user-supplied URL from the server without opening an SSRF hole:
// http(s) only, no private/loopback/link-local targets (checked on every
// redirect hop), 10s timeout, 2 MB cap. Returns the page as plain text.
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 3;

// Errors whose message is safe and useful to show to the user
export class PublicError extends Error {}

export function isPrivateAddress(ip) {
  if (ip.startsWith("::ffff:")) ip = ip.slice(7); // IPv4-mapped IPv6
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 100 && b >= 64 && b <= 127) || // CGNAT
      (a === 169 && b === 254) || // link-local / cloud metadata
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224 // multicast / reserved
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function assertPublic(url) {
  if (!/^https?:$/.test(url.protocol)) throw new PublicError("Only http(s) links are supported");
  if (url.username || url.password) throw new PublicError("Links with credentials are not supported");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw new PublicError("Couldn't resolve that link");
  // ponytail: DNS is resolved again by fetch, so a rebinding host could still flip
  // between checks; pin the IP with a custom undici dispatcher if this ever matters.
  if (addrs.some((a) => isPrivateAddress(a.address))) throw new PublicError("That link points to a private address");
}

export async function fetchPageText(rawUrl) {
  let url;
  try {
    url = new URL(String(rawUrl).trim());
  } catch {
    throw new PublicError("That doesn't look like a valid link");
  }

  let res;
  for (let hop = 0; ; hop++) {
    await assertPublic(url);
    res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CareerCoachBot/1.0)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en,uk;q=0.8",
      },
    });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      if (hop >= MAX_REDIRECTS) throw new PublicError("Too many redirects");
      url = new URL(next, url);
      continue;
    }
    break;
  }
  if (!res.ok) throw new PublicError(`The site answered ${res.status} — it may block bots`);

  // read at most MAX_BYTES
  const reader = res.body.getReader();
  const chunks = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  const html = Buffer.concat(chunks).toString("utf8");
  return { url: url.href, text: htmlToText(html), html };
}

// Keeps what matters for a job ad: title/meta, JSON-LD (JobPosting) and visible text.
export function htmlToText(html) {
  const pick = (re) => (html.match(re)?.[1] ?? "").trim();
  const jsonLd = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim());
  const body = html
    .replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
  return [
    `TITLE: ${pick(/<title[^>]*>([\s\S]*?)<\/title>/i)}`,
    `META: ${pick(/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]+content=["']([^"']*)/i)}`,
    jsonLd.length ? `JSON-LD:\n${jsonLd.join("\n").slice(0, 8000)}` : "",
    `PAGE TEXT:\n${body}`,
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 20_000);
}
