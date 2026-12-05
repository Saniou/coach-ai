// Run: node scripts/check-applications.mjs
import assert from "node:assert/strict";
import { cleanApplication } from "../lib/applications.js";

assert.throws(() => cleanApplication({ company: "  ", role: "Dev" }), /required/);
const a = cleanApplication({ company: " Acme ", role: "Dev", status: "HACKED", url: "javascript:alert(1)", appliedAt: "nope", salary: "" });
assert.deepEqual(
  [a.company, a.status, a.url, a.appliedAt, a.salary],
  ["Acme", "APPLIED", null, null, null]
);
const b = cleanApplication({ company: "Acme", role: "Dev", status: "OFFER", url: "https://acme.dev/jobs/1", appliedAt: "2026-12-01" });
assert.equal(b.status, "OFFER");
assert.equal(b.url, "https://acme.dev/jobs/1");
assert.equal(b.appliedAt.toISOString().slice(0, 10), "2026-12-01");
console.log("applications: ok");
