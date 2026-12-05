// Run: node scripts/check-safe-fetch.mjs  (offline: only the SSRF guards + HTML parsing)
import assert from "node:assert/strict";
import { fetchPageText, htmlToText, isPrivateAddress } from "../lib/safe-fetch.js";

for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:127.0.0.1"])
  assert.equal(isPrivateAddress(ip), true, ip);
for (const ip of ["8.8.8.8", "172.32.0.1", "2606:4700::1111"]) assert.equal(isPrivateAddress(ip), false, ip);

for (const bad of ["http://127.0.0.1/", "http://169.254.169.254/latest/meta-data", "http://[::1]/", "file:///etc/passwd", "http://user:pw@example.com", "not a url"])
  await assert.rejects(fetchPageText(bad), (e) => e.constructor.name === "PublicError", bad);

const t = htmlToText(`<html><head><title>Dev @ Acme</title><script type="application/ld+json">{"@type":"JobPosting","title":"Dev"}</script></head>
<body><script>evil()</script><h1>Senior Dev</h1><p>React &amp; TS</p></body></html>`);
assert.match(t, /TITLE: Dev @ Acme/);
assert.match(t, /JobPosting/);
assert.match(t, /React & TS/);
assert.doesNotMatch(t, /evil/);
console.log("safe-fetch: ok");
