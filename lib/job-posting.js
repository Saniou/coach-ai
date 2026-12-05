// Reads a job ad's schema.org JobPosting (JSON-LD) — most job boards and ATSs
// (work.ua, DOU, Djinni, LinkedIn, Greenhouse, Lever…) embed it for Google Jobs.
// Lets the tracker fill a form without an AI call. Returns null if there's none.
import { findSkills } from "./job-fit.js";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  String(s ?? "").replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITIES[e.toLowerCase()] ?? m
  );

// description is HTML, sometimes entity-encoded twice ("&lt;p&gt;")
const htmlToPlain = (html) =>
  decode(
    decode(html)
      .replace(/<br\s*\/?>|<\/(p|div|li|h\d)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "- ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();

const arr = (v) => (Array.isArray(v) ? v : v == null ? [] : [v]);
const name = (v) => (typeof v === "string" ? v : v?.name ?? "");

function findPosting(node) {
  for (const n of arr(node)) {
    if (!n || typeof n !== "object") continue;
    if (arr(n["@type"]).includes("JobPosting")) return n;
    const inner = findPosting(n["@graph"]);
    if (inner) return inner;
  }
  return null;
}

function location(p) {
  const places = arr(p.jobLocation)
    .map((l) => l?.address ?? l)
    .map((a) => (typeof a === "string" ? a : [a?.addressLocality, name(a?.addressCountry)].filter(Boolean).join(", ")))
    .filter(Boolean);
  const remote = arr(p.jobLocationType).some((t) => /telecommute/i.test(t));
  return [...new Set(places)].slice(0, 2).concat(remote ? ["Remote"] : []).join(" · ");
}

function salary(p) {
  const s = p.baseSalary ?? p.estimatedSalary;
  const v = s?.value ?? {};
  const [min, max] = [v.minValue ?? v.value ?? (typeof v === "number" ? v : null), v.maxValue];
  if (min == null && max == null) return "";
  const n = (x) => Number(x).toLocaleString("en-US");
  const unit = { HOUR: "/hour", DAY: "/day", WEEK: "/week", MONTH: "/month", YEAR: "/year" }[String(v.unitText ?? "").toUpperCase()] ?? "";
  return `${[min, max].filter((x) => x != null).map(n).join("–")} ${s.currency ?? ""}${unit}`.replace(/\s+/g, " ").trim();
}

// -> { company, role, location, salary, notes } or null
export function parseJobPosting(html) {
  let posting = null;
  for (const m of String(html).matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      posting = findPosting(JSON.parse(m[1].trim()));
    } catch {
      continue; // broken JSON-LD on some sites
    }
    if (posting) break;
  }
  if (!posting?.title) return null;

  const description = htmlToPlain(posting.description);
  // skills the dictionary recognises in the ad, for a one-line summary
  const skills = findSkills(`${posting.title}\n${description}`);
  const type = arr(posting.employmentType).map((t) => String(t).replace(/_/g, "-").toLowerCase()).join(", ");
  const notes = [
    skills.length && `- Skills: ${skills.slice(0, 15).join(", ")}`,
    type && `- Employment: ${type}`,
    description,
  ]
    .filter(Boolean)
    .join("\n");

  const cut = (v, n) => decode(v).trim().slice(0, n);
  return {
    company: cut(name(posting.hiringOrganization), 120),
    role: cut(posting.title, 120),
    location: cut(location(posting), 120),
    salary: cut(salary(posting), 60),
    notes: notes.slice(0, 5000),
  };
}

