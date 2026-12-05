import { Award, Calendar, Check, Linkedin, Mail, MapPin, Phone, Star, Twitter } from "lucide-react";
import { getTemplate, resolveTheme } from "@/lib/resume-templates";

// One A4 page (96dpi) rendering structured resume data in a template.
// Pure component: used for previews, thumbnails (server & client) and the PDF.

const PAGE = "relative w-[794px] min-h-[1123px] shrink-0 overflow-hidden bg-white text-[11.5px] leading-[1.5] text-[#2b2b2b] font-sans";

const safeHref = (url) => (/^https?:\/\//i.test(url ?? "") ? url : undefined);
const dates = (e) => [e.startDate, e.current ? "Present" : e.endDate].filter(Boolean).join(" – ");
const splitSkills = (s) => (s ?? "").split(/[,\n]/).map((x) => x.trim()).filter(Boolean);

// "- line" / "• line" -> bullet list, everything else -> paragraphs
function Description({ text }) {
  if (!text) return null;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const bullet = /^[-•*]\s*/;
  const blocks = []; // consecutive bullet lines share one <ul>
  for (const l of lines) {
    const last = blocks.at(-1);
    if (!bullet.test(l)) blocks.push(l);
    else if (Array.isArray(last)) last.push(l.replace(bullet, ""));
    else blocks.push([l.replace(bullet, "")]);
  }
  return (
    <div className="mt-1 space-y-0.5">
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className="list-disc pl-4">{b.map((x, j) => <li key={j}>{x}</li>)}</ul>
        ) : (
          <p key={i}>{b}</p>
        )
      )}
    </div>
  );
}

function contactItems(c = {}) {
  return [
    c.email && { icon: Mail, text: c.email, href: `mailto:${c.email}` },
    c.mobile && { icon: Phone, text: c.mobile },
    c.linkedin && { icon: Linkedin, text: c.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: safeHref(c.linkedin) },
    c.twitter && { icon: Twitter, text: c.twitter.replace(/^https?:\/\/(www\.)?/, ""), href: safeHref(c.twitter) },
    c.location && { icon: MapPin, text: c.location },
  ].filter(Boolean);
}

function Contacts({ c, icons = true, iconColor, sep, className = "" }) {
  const items = contactItems(c);
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${className}`}>
      {items.map(({ icon: Icon, text, href }, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {sep && i > 0 && <span className="-ml-2.5 mr-1.5 opacity-60">{sep}</span>}
          {icons && <Icon className="h-3 w-3 shrink-0" style={{ color: iconColor }} />}
          {href ? <a href={href} className="hover:underline">{text}</a> : text}
        </span>
      ))}
    </div>
  );
}

function Meta({ entry, icons, className = "" }) {
  return (
    <div className={`flex flex-wrap gap-x-4 text-[10.5px] text-[#6b6b6b] ${className}`}>
      {dates(entry) && (
        <span className="inline-flex items-center gap-1">{icons && <Calendar className="h-3 w-3" />}{dates(entry)}</span>
      )}
      {entry.location && (
        <span className="inline-flex items-center gap-1">{icons && <MapPin className="h-3 w-3" />}{entry.location}</span>
      )}
    </div>
  );
}

// Standard "Title / Company / meta / description" block
function Entry({ e, accent, icons }) {
  return (
    <div className="break-inside-avoid">
      <h4 className="text-[14px] leading-tight text-[#1b1b1b]">{e.title}</h4>
      {e.organization && <p className="text-[12px] font-bold" style={{ color: accent }}>{e.organization}</p>}
      <Meta entry={e} icons={icons} />
      <Description text={e.description} />
    </div>
  );
}

// Section title: uppercase with a thick underline (Double, Banner)
function RuledTitle({ children, color }) {
  return (
    <h3 className="mb-2 border-b-[3px] pb-0.5 text-[17px] font-extrabold uppercase tracking-tight" style={{ borderColor: color, color }}>
      {children}
    </h3>
  );
}

// Certifications / Passions / Strengths: icon + title (+ issuer) + description
const HL_ICON = { certifications: Award, passions: Star, strengths: Check };
function Highlights({ items, kind, accent, icons = true, light = false, cols = 1 }) {
  const Icon = HL_ICON[kind];
  return (
    <div className={cols > 1 ? `grid gap-x-6 gap-y-3 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}` : "space-y-2.5"}>
      {items.map((h, i) => (
        <div key={i} className="flex break-inside-avoid gap-2">
          {icons && <Icon className="mt-[3px] h-3.5 w-3.5 shrink-0" style={{ color: light ? "#fff" : accent }} />}
          <div className="min-w-0">
            <p className="font-bold" style={{ color: light ? "#fff" : kind === "certifications" ? accent : "#1b1b1b" }}>{h.title}</p>
            {h.organization && <p className={light ? "text-white/75" : "text-[#6b6b6b]"}>{h.organization}</p>}
            {h.description && <p className={light ? "text-white/85" : ""}>{h.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

const filled = (items) => (items ?? []).filter((x) => x?.title?.trim());

// Builds [title, content] pairs for the sections that have data
function sections(d, renderEntries, renderHighlights) {
  const hl = (key, title) => filled(d[key]).length > 0 && [title, renderHighlights(filled(d[key]), key)];
  return {
    summary: d.summary && ["Summary", <p key="s">{d.summary}</p>],
    skills: splitSkills(d.skills).length > 0 && ["Skills", <p key="k">{splitSkills(d.skills).join(", ")}</p>],
    experience: d.experience?.length > 0 && ["Experience", renderEntries(d.experience)],
    education: d.education?.length > 0 && ["Education", renderEntries(d.education)],
    projects: d.projects?.length > 0 && ["Projects", renderEntries(d.projects)],
    certifications: hl("certifications", "Certifications"),
    passions: hl("passions", "Passions"),
    strengths: hl("strengths", "Strengths"),
  };
}

// section order per column
const MAIN = ["summary", "experience", "education"];
const SIDE = ["skills", "certifications", "strengths", "passions", "projects"];
const ONE = ["summary", "skills", "experience", "education", "projects", "certifications", "strengths", "passions"];
const pick = (s, keys) => keys.map((k) => s[k]).filter(Boolean);

const PATTERNS = {
  hex: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='98' viewBox='0 0 56 98'%3E%3Cpath d='M28 66L0 50V16L28 0l28 16v34L28 66zm0 32L0 82V66l28 16 28-16v16L28 98z' fill='none' stroke='%23000' stroke-opacity='.1'/%3E%3C/svg%3E\")",
  dots: "radial-gradient(rgb(0 0 0 / 0.09) 1px, transparent 1px)",
};

/* ───────────── 1 · Double ───────────── */
function Double({ d, colors, options }) {
  const icons = options.icons === "on";
  const list = (items) => <div className="space-y-3">{items.map((e, i) => <Entry key={i} e={e} accent={colors.accent} icons={icons} />)}</div>;
  const s = sections(d, list, (items, kind) => <Highlights items={items} kind={kind} accent={colors.accent} icons={icons} />);
  const Block = ([title, body]) => (
    <section key={title} className="mb-5"><RuledTitle color={colors.heading}>{title}</RuledTitle>{body}</section>
  );
  return (
    <div className={PAGE}>
      {options.pattern !== "none" && (
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-[380px] w-[420px] [mask-image:linear-gradient(to_bottom_left,#000,transparent_70%)]"
          style={{ backgroundImage: PATTERNS[options.pattern], backgroundSize: options.pattern === "dots" ? "14px 14px" : undefined }}
        />
      )}
      <div className="relative p-10">
        <Header d={d} accent={colors.accent} icons={icons} />
        <div className="mt-6 grid grid-cols-[1.45fr_1fr] gap-8">
          <div>{pick(s, MAIN).map(Block)}</div>
          <div>{pick(s, SIDE).map(Block)}</div>
        </div>
      </div>
    </div>
  );
}

function Header({ d, accent, icons, light }) {
  const c = d.contactInfo ?? {};
  return (
    <header>
      <h1 className={`text-[34px] font-extrabold uppercase leading-none tracking-tight ${light ? "text-white" : "text-[#1b1b1b]"}`}>
        {c.name || "Your Name"}
      </h1>
      {c.headline && <p className="mt-1.5 text-[15px] font-bold" style={{ color: accent }}>{c.headline}</p>}
      <Contacts c={c} icons={icons} iconColor={light ? undefined : accent} className={`mt-2 ${light ? "text-white/85" : ""}`} />
    </header>
  );
}

/* ───────────── 2 · Elegant ───────────── */
function Elegant({ d, colors, options }) {
  const c = d.contactInfo ?? {};
  const titleFont = options.font === "serif" ? "font-[Georgia,'Times_New_Roman',serif]" : "font-sans";
  const center = options.align === "center";
  const list = (items) => (
    <div className="space-y-3">
      {items.map((e, i) => (
        <div key={i} className="break-inside-avoid">
          <div className="flex justify-between gap-4">
            <span className="text-[15px]" style={{ color: colors.accent }}>{e.organization}</span>
            <span className="text-[#6b6b6b]">{e.location}</span>
          </div>
          <div className="flex justify-between gap-4 font-bold text-[#1b1b1b]">
            <span>{e.title}</span>
            <span className="shrink-0 font-normal text-[#6b6b6b]">{dates(e)}</span>
          </div>
          <Description text={e.description} />
        </div>
      ))}
    </div>
  );
  const s = sections(d, list, (items, kind) => (
    <Highlights items={items} kind={kind} accent={colors.heading} cols={kind === "certifications" ? 2 : 3} />
  ));
  return (
    <div className={`${PAGE} px-14 py-11`}>
      <header className={center ? "text-center" : ""}>
        <h1 className={`text-[28px] font-bold uppercase tracking-wide text-[#1b1b1b] ${titleFont}`}>{c.name || "Your Name"}</h1>
        {c.headline && <p className="text-[15px] text-[#6b6b6b]">{c.headline}</p>}
        <Contacts c={c} icons={false} sep="•" className={`mt-1 ${center ? "justify-center" : ""}`} />
      </header>
      {pick(s, ONE).map(([title, body]) => (
        <section key={title} className="mt-5">
          <h3
            className={`mb-2 border-t border-[#d4d4d4] pt-2 text-[16px] ${titleFont} ${center ? "text-center" : "uppercase tracking-[0.12em] text-[13px]"}`}
            style={{ color: colors.heading }}
          >
            {title}
          </h3>
          {body}
        </section>
      ))}
    </div>
  );
}

/* ───────────── 3 · Sidebar ───────────── */
function Sidebar({ d, colors, options }) {
  const list = (items) => (
    <div className="space-y-3.5">
      {items.map((e, i) => (
        <div key={i} className="break-inside-avoid">
          <div className="flex justify-between gap-4 text-[14px] text-[#1b1b1b]"><span>{e.title}</span><span className="shrink-0 text-[11px]">{dates(e)}</span></div>
          <div className="flex justify-between gap-4"><span style={{ color: colors.accent }}>{e.organization}</span><span className="text-[#6b6b6b]">{e.location}</span></div>
          <Description text={e.description} />
        </div>
      ))}
    </div>
  );
  // everything except MAIN sits in the coloured panel -> light highlights
  const s = sections(d, list, (items, kind) => <Highlights items={items} kind={kind} light />);
  const sideList = (items) => (
    <div className="space-y-3">
      {items.map((e, i) => (
        <div key={i}>
          <p className="font-bold" style={{ color: "#fff" }}>{e.title}</p>
          <p className="text-white/75">{[e.organization, dates(e)].filter(Boolean).join(" · ")}</p>
          <div className="text-white/85"><Description text={e.description} /></div>
        </div>
      ))}
    </div>
  );
  const main = pick(s, MAIN);
  const side = pick({ ...s, projects: d.projects?.length > 0 && ["Projects", sideList(d.projects)] }, SIDE);
  const c = d.contactInfo ?? {};
  return (
    <div className={`${PAGE} grid ${options.side === "left" ? "grid-cols-[250px_1fr]" : "grid-cols-[1fr_250px]"}`}>
      <div className={`p-9 ${options.side === "left" ? "order-2" : ""}`}>
        <header className="mb-6">
          <h1 className="text-[32px] font-medium uppercase leading-none tracking-tight text-[#1b1b1b]">{c.name || "Your Name"}</h1>
          {c.headline && <p className="mt-1.5 text-[15px]" style={{ color: colors.accent }}>{c.headline}</p>}
          <Contacts c={c} iconColor={colors.accent} className="mt-2" />
        </header>
        {main.map(([title, body]) => (
          <section key={title} className="mb-5">
            <h3 className="mb-2 border-b border-[#d4d4d4] pb-1 text-[14px] font-medium uppercase tracking-[0.08em] text-[#1b1b1b]">{title}</h3>
            {body}
          </section>
        ))}
      </div>
      <aside className="px-6 py-9 text-white/90" style={{ background: colors.sidebar }}>
        {side.map(([title, body]) => (
          <section key={title} className="mb-6">
            <h3 className="mb-2 border-b border-white/40 pb-1 text-[14px] font-medium uppercase tracking-[0.08em] text-white">{title}</h3>
            {body}
          </section>
        ))}
      </aside>
    </div>
  );
}

/* ───────────── 4 · Timeline ───────────── */
function Timeline({ d, colors, options }) {
  const icons = options.icons === "on";
  const markerCls = { dot: "rounded-full", square: "", none: "hidden" }[options.marker];
  const list = (items) => (
    <div>
      {items.map((e, i) => (
        <div key={i} className="grid break-inside-avoid grid-cols-[140px_1fr]">
          <div className="pb-4 pr-4">
            <p className="font-bold text-[#1b1b1b]">{dates(e)}</p>
            <p className="text-[10.5px] text-[#6b6b6b]">{e.location}</p>
          </div>
          <div className="relative border-l pb-4 pl-5" style={{ borderColor: `${colors.marker}40` }}>
            <span className={`absolute -left-[4px] top-1 h-[7px] w-[7px] ${markerCls}`} style={{ background: colors.marker }} />
            <h4 className="text-[14px] leading-tight text-[#1b1b1b]">{e.title}</h4>
            <p className="text-[12px] font-bold" style={{ color: colors.accent }}>{e.organization}</p>
            <Description text={e.description} />
          </div>
        </div>
      ))}
    </div>
  );
  const s = sections(d, list, (items, kind) => (
    <Highlights items={items} kind={kind} accent={colors.accent} icons={icons} cols={2} />
  ));
  return (
    <div className={`${PAGE} p-10`}>
      <Header d={d} accent={colors.accent} icons={icons} />
      {pick(s, ONE).map(([title, body]) => (
        <section key={title} className="mt-5">
          <h3 className="mb-2 text-[17px] font-extrabold uppercase tracking-tight text-[#1b1b1b]">{title}</h3>
          {body}
        </section>
      ))}
    </div>
  );
}

/* ───────────── 5 · Banner ───────────── */
function Banner({ d, colors, options }) {
  const icons = options.icons === "on";
  const list = (items) => <div className="space-y-3">{items.map((e, i) => <Entry key={i} e={e} accent={colors.accent} icons={icons} />)}</div>;
  const two = options.columns === "two";
  const s = sections(d, list, (items, kind) => (
    <Highlights items={items} kind={kind} accent={colors.accent} icons={icons} cols={two ? 1 : 2} />
  ));
  const Block = ([title, body]) => (
    <section key={title} className="mb-5"><RuledTitle color={colors.band}>{title}</RuledTitle>{body}</section>
  );
  return (
    <div className={PAGE}>
      <div className="px-10 pb-5 pt-8" style={{ background: colors.band }}>
        <Header d={d} accent="rgb(255 255 255 / 0.9)" icons={icons} light />
      </div>
      <div className={`p-10 pt-6 ${two ? "grid grid-cols-[1.45fr_1fr] gap-8" : ""}`}>
        {two ? (
          <>
            <div>{pick(s, MAIN).map(Block)}</div>
            <div>{pick(s, SIDE).map(Block)}</div>
          </>
        ) : (
          pick(s, ONE).map(Block)
        )}
      </div>
    </div>
  );
}

const LAYOUTS = { double: Double, elegant: Elegant, sidebar: Sidebar, timeline: Timeline, banner: Banner };

export default function ResumeDocument({ data, template, theme, id, className = "", legacyContent }) {
  const t = getTemplate(template);
  // resumes made with the old markdown editor have no structured data yet
  if (!data && legacyContent) {
    return (
      <div id={id} className={`${PAGE} whitespace-pre-wrap p-12 ${className}`}>
        {legacyContent}
      </div>
    );
  }
  const Layout = LAYOUTS[t.id];
  return (
    <div id={id} className={className}>
      <Layout d={data ?? {}} {...resolveTheme(t.id, theme)} />
    </div>
  );
}
