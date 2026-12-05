// Run: node scripts/check-resume-templates.mjs
import assert from "node:assert/strict";
import { RESUME_TEMPLATES, cleanTheme, resolveTheme, templateOrDefault } from "../lib/resume-templates.js";

assert.equal(templateOrDefault("nope"), "double");
assert.equal(templateOrDefault("classic"), "double"); // old ids fall back
for (const t of RESUME_TEMPLATES) {
  const r = resolveTheme(t.id, null);
  assert.deepEqual(Object.keys(r.colors), Object.keys(t.colors));
  for (const [k, d] of Object.entries(t.options)) assert.ok(d.default in d.choices, `${t.id}.${k} default`);
}
const bad = cleanTheme("sidebar", {
  colors: { sidebar: "red;background:url(x)", accent: "#ABCDEF", heading: "#000000" },
  options: { side: "left", evil: "x", __proto__: { side: "x" } },
});
assert.deepEqual(bad, { colors: { accent: "#abcdef" }, options: { side: "left" } });
assert.equal(resolveTheme("sidebar", bad).colors.sidebar, "#0f5257");
console.log("resume-templates: ok");
