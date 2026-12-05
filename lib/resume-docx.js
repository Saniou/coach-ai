// Word (.docx) export that mirrors the HTML templates in components/resume-document.jsx:
// columns, side panel and header band are borderless/shaded tables. Same data,
// colours and options. Loaded on demand from the builder.
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Header,
  HeightRule,
  Packer,
  Paragraph,
  ShadingType,
  Tab,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import { getTemplate, resolveTheme } from "./resume-templates.js";

// The HTML page is 794×1123px = A4, so 1px = 15 twips and font px × 1.5 = half-points.
const PAGE_W = 11906;
const PAGE_H = 16838;
const tw = (px) => Math.round(px * 15);
const fs = (px) => Math.round(px * 1.5);
const hex = (c) => (c ?? "#1b1b1b").replace("#", "").toUpperCase();
const INK = "1B1B1B";
const BODY = "2B2B2B";
const SOFT = "6B6B6B";
const SANS = "Segoe UI";
const SERIF = "Georgia";
const SYMBOL = "Segoe UI Symbol";

const dates = (e) => [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" – ");
const splitSkills = (s) => (s ?? "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const filled = (items) => (items ?? []).filter((x) => x?.title?.trim());
const safeHref = (u) => (/^https?:\/\//i.test(u ?? "") ? u : undefined);
const bare = (u) => u.replace(/^https?:\/\/(www\.)?/, "");

const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };

const run = (text, o = {}) => new TextRun({ text, font: SANS, size: fs(11.5), color: BODY, ...o });
const tabRun = (text, o = {}) => new TextRun({ font: SANS, size: fs(11.5), color: SOFT, ...o, children: [new Tab(), text ?? ""] });
const para = (children, o = {}) => new Paragraph({ children, spacing: { after: 0 }, ...o });
// 1pt paragraph: Word needs one after a table / in a header, and it must not take up room
const tiny = () => new Paragraph({ children: [run("", { size: 2 })], spacing: { before: 0, after: 0, line: 20, lineRule: "exact" } });

// Borderless layout table. cells: [{ width (twips), children, fill?, margins? }]
function grid(cells, { indent, minHeight } = {}) {
  const width = cells.reduce((s, c) => s + c.width, 0);
  return new Table({
    width: { size: width, type: WidthType.DXA },
    columnWidths: cells.map((c) => c.width),
    layout: TableLayoutType.FIXED,
    borders: NO_BORDERS,
    ...(indent != null && { indent: { size: indent, type: WidthType.DXA } }),
    rows: [
      new TableRow({
        ...(minHeight && { height: { value: minHeight, rule: HeightRule.ATLEAST } }),
        children: cells.map(
          (c) =>
            new TableCell({
              width: { size: c.width, type: WidthType.DXA },
              borders: c.borders ?? NO_BORDERS,
              margins: { top: 0, bottom: 0, left: 0, right: 0, ...c.margins },
              ...(c.fill && { shading: { type: ShadingType.CLEAR, color: "auto", fill: hex(c.fill) } }),
              children: c.children.length ? c.children : [para([])],
            })
        ),
      }),
    ],
  });
}

// "- line" → bullet, other lines → paragraphs (manual bullets keep the text colour, e.g. white in a side panel)
function description(text, color = BODY) {
  return (text ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) =>
      /^[-•*]\s*/.test(l)
        ? para([run("•\t", { color }), run(l.replace(/^[-•*]\s*/, ""), { color })], {
            indent: { left: 240, hanging: 180 },
            tabStops: [{ type: TabStopType.LEFT, position: 240 }],
            spacing: { after: 20 },
          })
        : para([run(l, { color })], { spacing: { after: 30 } })
    );
}

function contactRuns(c, { icons, iconColor, color = BODY, sep }) {
  const items = [
    c.email && { icon: "✉", text: c.email },
    c.mobile && { icon: "☎", text: c.mobile },
    c.linkedin && { icon: "in", bold: true, text: bare(c.linkedin), href: safeHref(c.linkedin) },
    c.twitter && { icon: "X", bold: true, text: bare(c.twitter), href: safeHref(c.twitter) },
    c.location && { icon: "⌖", text: c.location },
  ].filter(Boolean);
  return items.flatMap((it, i) => {
    const out = [];
    if (i > 0) out.push(run(sep ? `  ${sep}  ` : "     ", { size: fs(11), color }));
    if (icons) out.push(run(`${it.icon} `, { font: it.bold ? SANS : SYMBOL, bold: it.bold, size: fs(10.5), color: hex(iconColor) }));
    const t = run(it.text, { size: fs(11), color });
    out.push(it.href ? new ExternalHyperlink({ link: it.href, children: [t] }) : t);
    return out;
  });
}

function header(d, { accent, icons, light = false, nameSize = 34, align, nameFont = SANS, nameColor, headlineColor, iconColor }) {
  const c = d.contactInfo ?? {};
  const textColor = light ? "FFFFFF" : nameColor ?? INK;
  return [
    para([run((c.name || "Your Name").toUpperCase(), { bold: true, size: fs(nameSize), color: textColor, font: nameFont })], { alignment: align }),
    c.headline &&
      para([run(c.headline, { bold: true, size: fs(15), color: headlineColor ?? (light ? "F2F2F2" : hex(accent)) })], {
        alignment: align,
        spacing: { before: 60 },
      }),
    para(contactRuns(c, { icons, iconColor: iconColor ?? accent, color: light ? "E6E6E6" : BODY, sep: icons ? undefined : "•" }), {
      alignment: align,
      spacing: { before: 100, after: 0 },
    }),
  ].filter(Boolean);
}

// Standard Title / Company / meta / description block (Double, Banner)
function entryStandard(e, accent) {
  const meta = [dates(e), e.location].filter(Boolean).join("     ");
  return [
    para([run(e.title ?? "", { size: fs(14), color: INK })], { spacing: { before: 160 }, keepNext: true }),
    e.organization && para([run(e.organization, { bold: true, size: fs(12), color: hex(accent) })], { keepNext: true }),
    meta && para([run(meta, { size: fs(10.5), color: SOFT })], { keepNext: true }),
    ...description(e.description),
  ].filter(Boolean);
}

// Two rows, each with right-aligned info at `right` twips (Elegant, Sidebar)
function entryTabbed(e, { right, top, bottom, rightTop, rightBottom }) {
  const tabs = [{ type: TabStopType.RIGHT, position: right }];
  return [
    para([run(top.text ?? "", top), tabRun(rightTop)], { tabStops: tabs, spacing: { before: 160 }, keepNext: true }),
    para([run(bottom.text ?? "", bottom), tabRun(rightBottom)], { tabStops: tabs, keepNext: true }),
    ...description(e.description),
  ];
}

const HL_ICON = { certifications: "✪", passions: "★", strengths: "✓" };

// Certifications / Passions / Strengths. cols > 1 → borderless grid
function highlights(items, kind, { accent, icons = true, light = false, cols = 1, width }) {
  const block = (h) =>
    [
      para(
        [
          ...(icons ? [run(`${HL_ICON[kind]}  `, { font: SYMBOL, color: light ? "FFFFFF" : hex(accent) })] : []),
          run(h.title, { bold: true, color: light ? "FFFFFF" : kind === "certifications" ? hex(accent) : INK }),
        ],
        { spacing: { before: 120 }, keepNext: true }
      ),
      h.organization && para([run(h.organization, { color: light ? "D9D9D9" : SOFT })], { keepNext: true }),
      h.description && para([run(h.description, { color: light ? "F2F2F2" : BODY })]),
    ].filter(Boolean);
  if (cols === 1) return items.flatMap(block);
  const colW = Math.floor(width / cols);
  const rows = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return rows.map((row) =>
    grid(
      Array.from({ length: cols }, (_, j) => ({
        width: colW,
        margins: { right: tw(16) },
        children: row[j] ? block(row[j]) : [],
      }))
    )
  );
}

// Section title styles
const titles = {
  ruled: (color) => (t) =>
    para([run(t.toUpperCase(), { bold: true, size: fs(17), color: hex(color) })], {
      spacing: { before: 320, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: hex(color), space: 1 } },
      keepNext: true,
    }),
  thin: (color, line) => (t) =>
    para([run(t.toUpperCase(), { size: fs(14), color: hex(color), characterSpacing: 18 })], {
      spacing: { before: 300, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: line, space: 2 } },
      keepNext: true,
    }),
  bold: () => (t) => para([run(t.toUpperCase(), { bold: true, size: fs(17), color: INK })], { spacing: { before: 320, after: 80 }, keepNext: true }),
};

// [title, blocks] pairs in the same order/columns as the HTML templates
function sections(d, entries, hl, skillColor = BODY) {
  const H = (key, title) => filled(d[key]).length > 0 && [title, hl(filled(d[key]), key)];
  return {
    summary: d.summary && ["Summary", [para([run(d.summary)])]],
    skills: splitSkills(d.skills).length > 0 && ["Skills", [para([run(splitSkills(d.skills).join(", "), { color: skillColor })])]],
    experience: d.experience?.length > 0 && ["Experience", entries(d.experience)],
    education: d.education?.length > 0 && ["Education", entries(d.education)],
    projects: d.projects?.length > 0 && ["Projects", entries(d.projects)],
    certifications: H("certifications", "Certifications"),
    passions: H("passions", "Passions"),
    strengths: H("strengths", "Strengths"),
  };
}
const MAIN = ["summary", "experience", "education"];
const SIDE = ["skills", "certifications", "strengths", "passions", "projects"];
const ONE = ["summary", "skills", "experience", "education", "projects", "certifications", "strengths", "passions"];
const render = (s, keys, title) => keys.map((k) => s[k]).filter(Boolean).flatMap(([t, blocks]) => [title(t), ...blocks]);

// Two-column body: widths in the HTML ratio 1.45 : 1 with a 32px gap
function twoCols(width, left, right) {
  const gap = tw(32);
  const l = Math.round(((width - gap) * 1.45) / 2.45);
  return grid([
    { width: l + gap / 2, margins: { right: gap / 2 }, children: left },
    { width: width - l - gap / 2, margins: { left: gap / 2 }, children: right },
  ]);
}

/* ───────── layouts: each returns { children, margins, fullBleed } ───────── */

function double(d, { colors, options }) {
  const icons = options.icons === "on";
  const width = PAGE_W - 2 * tw(40);
  const s = sections(d, (xs) => xs.flatMap((e) => entryStandard(e, colors.accent)), (xs, k) => highlights(xs, k, { accent: colors.accent, icons }));
  const title = titles.ruled(colors.heading);
  return {
    margins: tw(40),
    children: [...header(d, { accent: colors.accent, icons }), para([], { spacing: { after: 120 } }), twoCols(width, render(s, MAIN, title), render(s, SIDE, title))],
  };
}

function elegant(d, { colors, options }) {
  const width = PAGE_W - 2 * tw(56);
  const font = options.font === "serif" ? SERIF : SANS;
  const center = options.align === "center";
  const c = d.contactInfo ?? {};
  const s = sections(
    d,
    (xs) =>
      xs.flatMap((e) =>
        entryTabbed(e, {
          right: width,
          top: { text: e.organization, size: fs(15), color: hex(colors.accent) },
          bottom: { text: e.title, bold: true, color: INK },
          rightTop: e.location,
          rightBottom: dates(e),
        })
      ),
    (xs, k) => highlights(xs, k, { accent: colors.heading, cols: k === "certifications" ? 2 : 3, width })
  );
  const title = (t) =>
    para([run(center ? t : t.toUpperCase(), { font, size: fs(center ? 16 : 13), color: hex(colors.heading), characterSpacing: center ? 0 : 24 })], {
      alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { before: 300, after: 100 },
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: "D4D4D4", space: 6 } },
      keepNext: true,
    });
  const align = center ? AlignmentType.CENTER : AlignmentType.LEFT;
  return {
    margins: { x: tw(56), y: tw(44) },
    children: [
      para([run((c.name || "Your Name").toUpperCase(), { font, bold: true, size: fs(28), color: INK, characterSpacing: 20 })], { alignment: align }),
      c.headline && para([run(c.headline, { size: fs(15), color: SOFT })], { alignment: align }),
      para(contactRuns(c, { icons: false, sep: "•" }), { alignment: align, spacing: { before: 60 } }),
      ...render(s, ONE, title),
    ].filter(Boolean),
  };
}

function sidebar(d, { colors, options }) {
  const sideW = tw(250);
  const mainW = PAGE_W - sideW;
  const pad = tw(36);
  const inner = mainW - 2 * pad;
  const s = sections(
    d,
    (xs) =>
      xs.flatMap((e) =>
        entryTabbed(e, {
          right: inner,
          top: { text: e.title, size: fs(14), color: INK },
          bottom: { text: e.organization, color: hex(colors.accent) },
          rightTop: dates(e),
          rightBottom: e.location,
        })
      ),
    (xs, k) => highlights(xs, k, { light: true }),
    "F2F2F2" // skills sit in the coloured panel
  );
  const sideProjects =
    d.projects?.length > 0 && [
      "Projects",
      d.projects.flatMap((e) => [
        para([run(e.title ?? "", { bold: true, color: "FFFFFF" })], { spacing: { before: 120 } }),
        para([run([e.organization, dates(e)].filter(Boolean).join(" · "), { color: "D9D9D9" })]),
        ...description(e.description, "F2F2F2"),
      ]),
    ];
  const c = d.contactInfo ?? {};
  const main = [
    para([run((c.name || "Your Name").toUpperCase(), { size: fs(32), color: INK })]),
    c.headline && para([run(c.headline, { size: fs(15), color: hex(colors.accent) })], { spacing: { before: 60 } }),
    para(contactRuns(c, { icons: true, iconColor: colors.accent }), { spacing: { before: 100, after: 120 } }),
    ...render(s, MAIN, titles.thin(INK, "D4D4D4")),
  ].filter(Boolean);
  const side = render({ ...s, projects: sideProjects }, SIDE, titles.thin("FFFFFF", "BFBFBF"));
  const mainCell = { width: mainW, margins: { top: pad, bottom: pad, left: pad, right: pad }, children: main };
  const sideCell = { width: sideW, fill: colors.sidebar, margins: { top: pad, bottom: pad, left: tw(24), right: tw(24) }, children: side };
  return {
    fullBleed: true,
    // Word adds the cells' top/bottom padding on top of the row height
    children: [grid(options.side === "left" ? [sideCell, mainCell] : [mainCell, sideCell], { minHeight: PAGE_H - 2 * pad - 80 })],
  };
}

function timeline(d, { colors, options }) {
  const icons = options.icons === "on";
  const width = PAGE_W - 2 * tw(40);
  const dateW = tw(140);
  const marker = { dot: "●", square: "■", none: "" }[options.marker];
  const entries = (xs) =>
    xs.map((e) =>
      grid([
        {
          width: dateW,
          margins: { right: tw(16) },
          children: [para([run(dates(e), { bold: true, color: INK })]), e.location && para([run(e.location, { size: fs(10.5), color: SOFT })])].filter(Boolean),
        },
        {
          width: width - dateW,
          margins: { left: tw(20), bottom: tw(16) },
          borders: { ...NO_BORDERS, left: { style: BorderStyle.SINGLE, size: 6, color: hex(colors.marker) } },
          children: [
            para([...(marker ? [run(`${marker}  `, { font: SYMBOL, size: fs(9), color: hex(colors.marker) })] : []), run(e.title ?? "", { size: fs(14), color: INK })]),
            e.organization && para([run(e.organization, { bold: true, size: fs(12), color: hex(colors.accent) })]),
            ...description(e.description),
          ].filter(Boolean),
        },
      ])
    );
  const s = sections(d, entries, (xs, k) => highlights(xs, k, { accent: colors.accent, icons, cols: 2, width }));
  return { margins: tw(40), children: [...header(d, { accent: colors.accent, icons }), ...render(s, ONE, titles.bold())] };
}

function banner(d, { colors, options }) {
  const icons = options.icons === "on";
  const two = options.columns === "two";
  const pad = tw(40);
  const width = PAGE_W - 2 * pad;
  const s = sections(
    d,
    (xs) => xs.flatMap((e) => entryStandard(e, colors.accent)),
    (xs, k) => highlights(xs, k, { accent: colors.accent, icons, cols: two ? 1 : 2, width })
  );
  const title = titles.ruled(colors.band);
  const band = grid(
    [{ width: PAGE_W, fill: colors.band, margins: { top: tw(32), bottom: tw(20), left: pad, right: pad }, children: header(d, { accent: colors.accent, icons, light: true, iconColor: "#FFFFFF" }) }],
    { indent: -pad }
  );
  return {
    margins: { x: pad, y: pad, top: 0 },
    children: [band, tiny(), ...(two ? [twoCols(width, render(s, MAIN, title), render(s, SIDE, title))] : render(s, ONE, title))],
  };
}

const LAYOUTS = { double, elegant, sidebar, timeline, banner };

export async function resumeToDocx(data, template, theme) {
  const t = getTemplate(template);
  const { children, margins = 0, fullBleed } = LAYOUTS[t.id](data ?? {}, resolveTheme(t.id, theme));
  const m = typeof margins === "number" ? { x: margins, y: margins } : margins;
  const top = fullBleed ? 0 : m.top ?? m.y;
  const spacerPages = top === 0; // pages 2+ get breathing room via an empty header

  const doc = new Document({
    styles: { default: { document: { run: { font: SANS, size: fs(11.5), color: BODY } } } },
    sections: [
      {
        properties: {
          titlePage: spacerPages,
          page: {
            size: { width: PAGE_W, height: PAGE_H },
            margin: {
              top,
              bottom: fullBleed ? 0 : m.y,
              left: fullBleed ? 0 : m.x,
              right: fullBleed ? 0 : m.x,
              header: 0,
              footer: 0,
            },
          },
        },
        ...(spacerPages && {
          headers: {
            first: new Header({ children: [tiny()] }),
            default: new Header({ children: [para([], { spacing: { before: tw(40) } })] }),
          },
        }),
        children: [...children, tiny()],
      },
    ],
  });
  return Packer.toBlob(doc);
}
