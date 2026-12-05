// Offline resume ↔ job match: no AI calls, no tokens. Finds known skills in the
// job text and checks which of them the resume mentions.
// Skills = lib/skills-dictionary.js (all industries) + optional extra terms,
// e.g. the user's IndustryInsight topSkills/recommendedSkills.
// ponytail: dictionary match — a skill the dictionary doesn't know is invisible;
// add it there, or use the Gemini ATS check when you need semantic matching.
import { SKILL_ENTRIES } from "./skills-dictionary.js";

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Latin terms need whole words ("Java" ≠ "JavaScript", works for "C++", "C#", ".NET").
// Ukrainian aliases are stems: they must start a word but may continue ("лідерств" → "лідерства").
const L = "\\w+#\\u0400-\\u04FF";
const matcher = (aliases) =>
  new RegExp(
    aliases
      .map((a) => `(?<![${L}.])${escape(a)}${/[Ѐ-ӿ]$/.test(a) ? "" : `(?![${L}]|\\.\\w)`}`)
      .join("|"),
    "i"
  );

const BASE = SKILL_ENTRIES.map(({ label, aliases }) => [label, matcher(aliases)]);

const extraMatchers = (extra) => {
  const known = new Set(SKILL_ENTRIES.flatMap((e) => e.aliases));
  return [...new Set(extra.map((t) => String(t).trim()).filter((t) => t.length > 1 && t.length < 60))]
    .filter((t) => !known.has(t.toLowerCase()))
    .map((t) => [t, matcher([t.toLowerCase()])]);
};

const find = (matchers, text) => new Set(matchers.filter(([, re]) => re.test(text)).map(([label]) => label));

// Perks/benefits aren't requirements ("Medical insurance" ≠ Insurance, "лікарняні" ≠ doctor).
// Drops a "Perks: …" line, and a whole "Що пропонуємо:" block up to the next heading.
const PERKS = /^[-•*\s]*(perks|benefits|we offer|what we offer|why join|що ми пропонуємо|ми пропонуємо|що пропонуємо|пропонуємо|бонуси|пільги|умови роботи|умови|соціальний пакет)(\s|:|$)/iu;
const isHeading = (l) => l.length < 60 && /:\s*$/.test(l);
export function stripPerks(text) {
  let skip = false;
  return String(text ?? "")
    .split("\n")
    .filter((line) => {
      const l = line.trim();
      // "Що пропонуємо:" / "Benefits" alone = heading → skip its block; "Perks: a, b" = just this line
      if (PERKS.test(l)) return (skip = isHeading(l) || (!l.includes(":") && l.length < 40)), false;
      if (isHeading(l)) skip = false;
      return !skip;
    })
    .join("\n");
}

// dictionary skills mentioned in a text (perks removed), in dictionary order
export const findSkills = (text) => [...find(BASE, stripPerks(text))];

// -> { score 0–100, matched[], missing[] } or null when the job text names too few known skills
export function jobFit(resumeText, rawJobText, extraSkills = []) {
  if (!resumeText || !rawJobText) return null;
  const jobText = stripPerks(rawJobText);
  const matchers = extraSkills.length ? [...BASE, ...extraMatchers(extraSkills)] : BASE;
  const wanted = [...find(matchers, jobText)];
  if (wanted.length < 3) return null; // not enough signal to score
  const has = find(matchers, resumeText);
  const matched = wanted.filter((k) => has.has(k));
  return {
    score: Math.round((matched.length / wanted.length) * 100),
    matched,
    missing: wanted.filter((k) => !has.has(k)),
  };
}
