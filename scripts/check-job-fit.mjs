// Run: node scripts/check-job-fit.mjs
import assert from "node:assert/strict";
import { findSkills, jobFit, stripPerks } from "../lib/job-fit.js";
import { DICTIONARY, SKILL_ENTRIES } from "../lib/skills-dictionary.js";
import { industries } from "../data/industries.js";

// dictionary sanity: every industry has a block, no alias points to two skills
for (const { id } of industries) assert.ok(DICTIONARY[id], `no dictionary block for industry "${id}"`);
const owner = new Map();
for (const { label, aliases } of SKILL_ENTRIES) {
  assert.ok(aliases.length, `${label}: no aliases`);
  for (const a of aliases) {
    assert.ok(a.length > 1, `${label}: alias "${a}" too short`);
    assert.ok(!owner.has(a) || owner.get(a) === label, `alias "${a}" is in both "${owner.get(a)}" and "${label}"`);
    owner.set(a, label);
  }
}

// tech
const job = "Senior Frontend: React, TypeScript, Next.js, Node.js, Docker. C# is a plus. Good English.";
const resume = "Built apps with ReactJS and TS. Deployed with docker. Some nodejs. Notes, next steps.";
const fit = jobFit(resume, job);
assert.deepEqual(fit.matched.sort(), ["Docker", "Node.js", "React", "TypeScript"]);
assert.deepEqual(fit.missing.sort(), ["C#", "English", "Frontend", "Next.js"]); // "next steps" is not Next.js
assert.equal(fit.score, 50);

// boundaries: "Java" is not JavaScript, "good" is not Go
assert.deepEqual(jobFit("JavaScript, good", "Java, Golang, Rust developer, ready to go").matched, []);
assert.equal(jobFit("React", "We value good people"), null); // too few skills to score
assert.equal(jobFit("", job), null);

// other industries + Ukrainian stems
const nurse = jobFit("Registered nurse, BLS certified, Epic", "Nurse: patient care, BLS, EHR, infection control");
assert.deepEqual(nurse.matched.sort(), ["EHR", "First aid", "Nursing"]);
const ua = jobFit(
  "Бухгалтер з досвідом у M.E.Doc, знання податкового обліку, лідерство",
  "Шукаємо бухгалтера: податкова звітність, медок, 1С, комунікабельність"
);
assert.ok(ua.matched.includes("Accounting") && ua.matched.includes("M.E.Doc") && ua.matched.includes("Tax"), JSON.stringify(ua));
assert.ok(ua.missing.includes("1C") && ua.missing.includes("Communication"), JSON.stringify(ua));

// extra terms from the user's industry insight
const extra = jobFit("Aspen HYSYS, process safety", "Need Aspen HYSYS, HAZOP, process safety, P&ID", ["Aspen HYSYS", "P&ID"]);
assert.deepEqual(extra.missing, ["P&ID"]);

// real extracted notes: perks line ignored, "Front End" with a space, game stack
const notes = "- Seniority: Middle Front End Developer\n- Stack: TypeScript, Pixi.js, GSAP, HTML/CSS\n- Perks: Medical insurance, paid vacation";
const pt = jobFit("Frontend dev: TypeScript, PixiJS, HTML, CSS", notes);
assert.ok(!pt.matched.concat(pt.missing).includes("Insurance"), JSON.stringify(pt));
assert.deepEqual(pt.missing, ["GSAP"]);

// a perks block under a heading is skipped until the next heading
const djinni = "Вимоги:\n- SEO, keyword research\n- Copywriting\nЩо пропонуємо:\n- 14 днів лікарняних\n- Медичне страхування\nОбов'язки:\n- Compliance";
assert.deepEqual(findSkills(djinni).sort(), ["Compliance", "Copywriting", "SEO"]);
assert.equal(stripPerks("Benefits: insurance, gym\nReact").trim(), "React");

console.log(`job-fit: ok (${SKILL_ENTRIES.length} skills, ${owner.size} aliases)`);
