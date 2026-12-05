// Run: node scripts/check-resume-docx.mjs [outDir]  -> one sample .docx per template (valid zip check)
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resumeToDocx } from "../lib/resume-docx.js";
import { RESUME_TEMPLATES, SAMPLE_RESUME } from "../lib/resume-templates.js";

const outDir = process.argv[2] ?? tmpdir(); // never litter the repo
for (const t of RESUME_TEMPLATES) {
  const blob = await resumeToDocx(SAMPLE_RESUME, t.id, null);
  const buf = Buffer.from(await blob.arrayBuffer());
  assert.equal(buf.subarray(0, 2).toString(), "PK", t.id); // docx = zip
  writeFileSync(join(outDir, `sample-${t.id}.docx`), buf);
}
console.log(`resume-docx: ok (${RESUME_TEMPLATES.length} templates) -> ${outDir}`);
