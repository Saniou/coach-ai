// Run: node scripts/check-job-posting.mjs
import assert from "node:assert/strict";
import { parseJobPosting } from "../lib/job-posting.js";

const ld = (obj) => `<html><head><script type="application/ld+json">${JSON.stringify(obj)}</script></head><body>x</body></html>`;

// typical board: @graph, array type, entity-encoded HTML description, salary range, remote
const job = parseJobPosting(
  ld({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "Board" },
      {
        "@type": ["JobPosting"],
        title: "Middle Front End Developer",
        hiringOrganization: { "@type": "Organization", name: "Playtech" },
        jobLocation: [{ "@type": "Place", address: { addressLocality: "Київ", addressCountry: { name: "UA" } } }],
        jobLocationType: "TELECOMMUTE",
        employmentType: ["FULL_TIME"],
        baseSalary: { currency: "USD", value: { minValue: 2500, maxValue: 3500, unitText: "MONTH" } },
        description: "&lt;p&gt;We need &lt;b&gt;TypeScript&lt;/b&gt; &amp;amp; Pixi.js&lt;/p&gt;&lt;ul&gt;&lt;li&gt;Git&lt;/li&gt;&lt;/ul&gt;",
      },
    ],
  })
);
assert.equal(job.company, "Playtech");
assert.equal(job.role, "Middle Front End Developer");
assert.equal(job.location, "Київ, UA · Remote");
assert.equal(job.salary, "2,500–3,500 USD/month");
assert.match(job.notes, /^- Skills: .*TypeScript.*PixiJS/m);
assert.match(job.notes, /- Employment: full-time/);
assert.match(job.notes, /TypeScript & Pixi\.js/);
assert.match(job.notes, /- Git/);
assert.doesNotMatch(job.notes, /<|&lt;/);

// no posting / broken JSON-LD -> null (falls back to Gemini)
assert.equal(parseJobPosting("<html><body>Hello</body></html>"), null);
assert.equal(parseJobPosting(`<script type="application/ld+json">{broken</script>`), null);
assert.equal(parseJobPosting(ld({ "@type": "Organization", name: "Acme" })), null);
console.log("job-posting: ok");
