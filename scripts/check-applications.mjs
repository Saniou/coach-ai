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

// reminders
import { upcoming } from "../lib/applications.js";
const now = new Date(2026, 11, 6, 15); // 6 Dec, afternoon
const r = upcoming(
  [
    { id: "1", status: "APPLIED", followUpAt: new Date(2026, 11, 4) }, // overdue follow-up -> kept
    { id: "2", status: "INTERVIEW", interviewAt: new Date(2026, 11, 6, 10) }, // today (earlier hour) -> kept
    { id: "3", status: "INTERVIEW", interviewAt: new Date(2026, 11, 1) }, // past interview -> dropped
    { id: "4", status: "REJECTED", followUpAt: new Date(2026, 11, 7) }, // rejected -> dropped
    { id: "5", status: "APPLIED", followUpAt: new Date(2026, 11, 20) }, // too far -> dropped
  ],
  now
);
assert.deepEqual(r.map((x) => [x.app.id, x.kind, x.inDays]), [["1", "followUp", -2], ["2", "interview", 0]]);
const c = cleanApplication({ company: "A", role: "B", interviewAt: "2026-12-10", followUpAt: "bad" });
assert.equal(c.interviewAt.toISOString().slice(0, 10), "2026-12-10");
assert.equal(c.followUpAt, null);
console.log("reminders: ok");

// analytics
import { analytics } from "../lib/applications.js";
const an = analytics(
  [
    { status: "WISHLIST", createdAt: new Date(2026, 11, 1) },
    { status: "APPLIED", appliedAt: new Date(2026, 11, 1), fit: { missing: ["Docker", "GraphQL"] } }, // Mon, this week
    { status: "INTERVIEW", appliedAt: new Date(2026, 10, 24), respondedAt: new Date(2026, 10, 28), fit: { missing: ["Docker"] } }, // last week, 4d
    { status: "OFFER", appliedAt: new Date(2026, 10, 20), respondedAt: new Date(2026, 10, 30) }, // 10d
    { status: "REJECTED", appliedAt: new Date(2026, 9, 1), respondedAt: new Date(2026, 9, 2), fit: { missing: ["Kafka"] } }, // too old for the chart
  ],
  now,
  4
);
assert.deepEqual(an.funnel.map((f) => [f.count, f.rate]), [[4, null], [2, 50], [1, 50]]);
assert.deepEqual(an.weekly.map((w) => w.count), [0, 1, 1, 1]); // 16 Nov wk: offer(20th), 23 Nov wk: interview, 30 Nov wk: applied
assert.equal(an.weekly[3].week.getDay(), 1); // weeks start on Monday
assert.equal(an.avgResponseDays, 5); // (4 + 10 + 1) / 3
assert.deepEqual(an.skillGaps, [{ skill: "Docker", count: 2 }, { skill: "GraphQL", count: 1 }]); // rejected ignored
assert.equal(an.scored, 2);
console.log("analytics: ok");

// csv
import { toCsv, toCsvBytes } from "../lib/applications.js";
import { writeFileSync } from "node:fs";
const sample = [
  { company: 'Acme, "Inc"', role: "=HYPERLINK()", status: "OFFER", location: "\u041A\u0438\u0457\u0432, \u0432\u0456\u0434\u0434\u0430\u043B\u0435\u043D\u043E", notes: "- line 1\r\n- line 2", fit: { score: 80 } },
  { company: "Playtech", role: "Middle Front End Developer", status: "APPLIED", url: "https://jobs.dou.ua/x/" },
];
const csv = toCsv(sample);
assert.ok(csv.startsWith("\uFEFFCompany\tRole\tStatus"));
const row = csv.split("\r\n")[1].split("\t");
assert.deepEqual(row.slice(0, 3), ['"Acme, ""Inc"""', "'=HYPERLINK()", "Offer"]); // quoted, formula defused
assert.equal(row[6], "\u041A\u0438\u0457\u0432, \u0432\u0456\u0434\u0434\u0430\u043B\u0435\u043D\u043E"); // commas are fine in TSV
assert.equal(row[11], '"\u2022 line 1\n\u2022 line 2"'); // bullets, one multi-line cell
const bytes = toCsvBytes(sample);
assert.deepEqual([...bytes.slice(0, 4)], [0xff, 0xfe, 0x43, 0x00]); // UTF-16LE BOM + "C"
if (process.argv[2]) writeFileSync(process.argv[2], bytes); // sample file for a manual Excel check
console.log("csv: ok");
