// Resume designs + what each one lets you customise. Everything is optional:
// missing/invalid values fall back to the template's defaults (resolveTheme).
// Rendering: components/resume-document.jsx

const PALETTE = ["#2f80ed", "#0f766e", "#14a3a3", "#7c3aed", "#db2777", "#dc2626", "#e0a526", "#16a34a", "#283a6b", "#1b1b1b"];
const DARKS = ["#0f5257", "#283a6b", "#1f2937", "#3b0764", "#7f1d1d", "#14532d", "#111111", "#334155"];
const INKS = ["#1b1b1b", "#283a6b", "#0f5257", "#7c3aed", "#b45309", "#2f80ed"];

export const RESUME_TEMPLATES = [
  {
    id: "double",
    name: "Double",
    note: "Two columns, bold rules",
    colors: {
      accent: { label: "Accent", default: "#2f80ed", swatches: PALETTE },
      heading: { label: "Section titles", default: "#1b1b1b", swatches: INKS },
    },
    options: {
      icons: { label: "Icons", default: "on", choices: { on: "Show", off: "Hide" } },
      pattern: { label: "Background", default: "none", choices: { none: "Plain", hex: "Hexagons", dots: "Dots" } },
    },
  },
  {
    id: "elegant",
    name: "Elegant",
    note: "Centred, serif titles",
    colors: {
      heading: { label: "Section titles", default: "#1b1b1b", swatches: INKS },
      accent: { label: "Company names", default: "#6b6b6b", swatches: ["#6b6b6b", ...PALETTE] },
    },
    options: {
      font: { label: "Title font", default: "serif", choices: { serif: "Serif", sans: "Sans" } },
      align: { label: "Header", default: "center", choices: { center: "Centred", left: "Left" } },
    },
  },
  {
    id: "sidebar",
    name: "Sidebar",
    note: "Colour side panel",
    colors: {
      sidebar: { label: "Side panel", default: "#0f5257", swatches: DARKS },
      accent: { label: "Accent", default: "#14a3a3", swatches: PALETTE },
    },
    options: {
      side: { label: "Panel side", default: "right", choices: { right: "Right", left: "Left" } },
    },
  },
  {
    id: "timeline",
    name: "Timeline",
    note: "Dates on a vertical line",
    colors: {
      accent: { label: "Accent", default: "#e0a526", swatches: PALETTE },
      marker: { label: "Timeline", default: "#1b1b1b", swatches: INKS },
    },
    options: {
      marker: { label: "Markers", default: "dot", choices: { dot: "Dots", square: "Squares", none: "None" } },
      icons: { label: "Icons", default: "on", choices: { on: "Show", off: "Hide" } },
    },
  },
  {
    id: "banner",
    name: "Banner",
    note: "Colour header band",
    colors: {
      band: { label: "Header band", default: "#283a6b", swatches: DARKS },
      accent: { label: "Accent", default: "#283a6b", swatches: [...DARKS.slice(0, 2), ...PALETTE] },
    },
    options: {
      columns: { label: "Layout", default: "two", choices: { two: "Two columns", one: "One column" } },
      icons: { label: "Icons", default: "on", choices: { on: "Show", off: "Hide" } },
    },
  },
];

export const DEFAULT_TEMPLATE = "double";

export const getTemplate = (id) =>
  RESUME_TEMPLATES.find((t) => t.id === id) ?? RESUME_TEMPLATES.find((t) => t.id === DEFAULT_TEMPLATE);

export const templateOrDefault = (id) => getTemplate(id).id;

const HEX = /^#[0-9a-f]{6}$/i;

// Keeps only valid overrides for this template (safe to store / feed to CSS).
export function cleanTheme(templateId, theme) {
  const t = getTemplate(templateId);
  const colors = {};
  const options = {};
  for (const key of Object.keys(t.colors)) {
    const v = theme?.colors?.[key];
    if (typeof v === "string" && HEX.test(v)) colors[key] = v.toLowerCase();
  }
  for (const [key, def] of Object.entries(t.options)) {
    const v = theme?.options?.[key];
    if (typeof v === "string" && Object.hasOwn(def.choices, v)) options[key] = v;
  }
  return { colors, options };
}

// Overrides + defaults = the full set a template renders with.
export function resolveTheme(templateId, theme) {
  const t = getTemplate(templateId);
  const clean = cleanTheme(t.id, theme);
  return {
    colors: Object.fromEntries(Object.entries(t.colors).map(([k, d]) => [k, clean.colors[k] ?? d.default])),
    options: Object.fromEntries(Object.entries(t.options).map(([k, d]) => [k, clean.options[k] ?? d.default])),
  };
}

// Shown in previews while the form is still empty.
export const SAMPLE_RESUME = {
  contactInfo: {
    name: "Alex Morgan",
    headline: "Senior Product Designer",
    email: "alex@example.com",
    mobile: "+380 67 000 0000",
    location: "Kyiv, Ukraine",
    linkedin: "https://linkedin.com/in/alex",
  },
  summary:
    "Product designer with 8 years of experience shipping consumer and B2B products. Led a redesign that lifted activation by 24%.",
  skills: "Figma, Design systems, Prototyping, User research, HTML/CSS, Accessibility",
  experience: [
    {
      title: "Senior Product Designer",
      organization: "Northwind",
      location: "Remote",
      startDate: "Mar 2021",
      current: true,
      description: "- Led the design system used by 6 product teams\n- Cut onboarding drop-off by 18%",
    },
    {
      title: "Product Designer",
      organization: "Contoso",
      location: "Kyiv",
      startDate: "Jan 2018",
      endDate: "Feb 2021",
      description: "- Designed the mobile app from zero to 200k users\n- Ran weekly usability tests",
    },
  ],
  education: [
    { title: "BA Graphic Design", organization: "National Academy of Arts", startDate: "Sep 2013", endDate: "Jun 2017", description: "" },
  ],
  projects: [
    { title: "Open icon set", organization: "Personal", startDate: "2022", current: true, description: "400+ open-source icons." },
  ],
  certifications: [{ title: "Google UX Design Certificate", organization: "Coursera", description: "" }],
  strengths: [
    { title: "Detail-oriented", description: "Pixel-level polish without losing the big picture." },
    { title: "Strong collaborator", description: "Works closely with engineering and product." },
  ],
  passions: [{ title: "Typography", description: "Collects and studies type specimens." }],
};

export const hasContent = (d) =>
  !!(
    d &&
    (d.summary || d.skills || d.contactInfo?.headline ||
      ["experience", "education", "projects", "certifications", "strengths", "passions"].some((k) => d[k]?.length))
  );
