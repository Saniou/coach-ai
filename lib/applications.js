// Job application tracker: pipeline columns + input sanitising shared by
// actions/applications.js (server) and the board (client).

export const STATUSES = [
  { id: "WISHLIST", label: "Wishlist" },
  { id: "APPLIED", label: "Applied" },
  { id: "INTERVIEW", label: "Interview" },
  { id: "OFFER", label: "Offer" },
  { id: "REJECTED", label: "Rejected" },
];

export const isStatus = (s) => STATUSES.some((x) => x.id === s);

const str = (v, max) => {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || null;
};

// Untrusted form input -> fields Prisma can store. Throws on missing required fields.
export function cleanApplication(input = {}) {
  const company = str(input.company, 120);
  const role = str(input.role, 120);
  if (!company || !role) throw new Error("Company and role are required");

  const url = str(input.url, 500);
  const date = (v) => {
    const d = v ? new Date(v) : null;
    return d && !Number.isNaN(d.getTime()) ? d : null;
  };
  return {
    company,
    role,
    status: isStatus(input.status) ? input.status : "APPLIED",
    url: url && /^https?:\/\//i.test(url) ? url : null, // only http(s) links are rendered as <a>
    location: str(input.location, 120),
    salary: str(input.salary, 60),
    notes: str(input.notes, 5000),
    appliedAt: date(input.appliedAt),
    followUpAt: date(input.followUpAt),
    interviewAt: date(input.interviewAt),
    resumeId: str(input.resumeId, 40),
    coverLetterId: str(input.coverLetterId, 40),
  };
}

const DAY = 86_400_000;
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Reminders for the tracker: interviews and follow-ups that are overdue or due
// within `days`, soonest first. Rejected applications are ignored.
export function upcoming(apps, now = new Date(), days = 7) {
  const today = startOfDay(now).getTime();
  return apps
    .filter((a) => a.status !== "REJECTED")
    .flatMap((a) =>
      [
        ["interview", a.interviewAt],
        ["followUp", a.followUpAt],
      ]
        .filter(([, d]) => d)
        .map(([kind, d]) => {
          const day = startOfDay(new Date(d)).getTime();
          return { app: a, kind, date: new Date(d), inDays: Math.round((day - today) / DAY) };
        })
    )
    // past interviews are history, past follow-ups are overdue tasks
    .filter((r) => r.inDays <= days && (r.kind === "followUp" || r.inDays >= 0))
    .sort((x, y) => x.date - y.date);
}

// statuses that mean "the company answered"
export const RESPONDED = ["INTERVIEW", "OFFER", "REJECTED"];

const WEEK = 7 * DAY;
const mondayOf = (d) => {
  const x = startOfDay(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

// Job-search analytics for the tracker, all from data already on the board
export function analytics(apps, now = new Date(), weeks = 8) {
  const sent = apps.filter((a) => a.status !== "WISHLIST");
  const interviews = apps.filter((a) => a.status === "INTERVIEW" || a.status === "OFFER");
  const offers = apps.filter((a) => a.status === "OFFER");
  const pct = (n, of) => (of ? Math.round((n / of) * 100) : null);

  // applications sent per week (Mon–Sun), oldest first
  const start = mondayOf(now).getTime() - (weeks - 1) * WEEK;
  const weekly = Array.from({ length: weeks }, (_, i) => ({ week: new Date(start + i * WEEK), count: 0 }));
  for (const a of sent) {
    const i = Math.floor((mondayOf(new Date(a.appliedAt ?? a.createdAt)).getTime() - start) / WEEK);
    if (weekly[i]) weekly[i].count++;
  }

  // days from applying to the first answer
  const waits = sent
    .filter((a) => a.respondedAt && a.appliedAt)
    .map((a) => (new Date(a.respondedAt) - new Date(a.appliedAt)) / DAY)
    .filter((d) => d >= 0);

  // skills the attached resumes miss, across active applications that have a fit score
  const scored = apps.filter((a) => a.fit && a.status !== "REJECTED");
  const gaps = new Map();
  for (const a of scored) for (const k of a.fit.missing) gaps.set(k, (gaps.get(k) ?? 0) + 1);

  return {
    funnel: [
      { label: "Sent", count: sent.length, rate: null },
      { label: "Interview", count: interviews.length, rate: pct(interviews.length, sent.length) },
      { label: "Offer", count: offers.length, rate: pct(offers.length, interviews.length) },
    ],
    weekly,
    avgResponseDays: waits.length ? Math.round(waits.reduce((s, d) => s + d, 0) / waits.length) : null,
    responses: waits.length,
    skillGaps: [...gaps].map(([skill, count]) => ({ skill, count })).sort((x, y) => y.count - x.count || x.skill.localeCompare(y.skill)).slice(0, 12),
    scored: scored.length,
  };
}

// Spreadsheet export of the board as tab-separated text. Saved as UTF-16LE with a
// BOM (see downloadCsv in the board), the one text format Excel splits into
// columns in every locale (Ukrainian Excel expects ";" in comma CSV) and reads
// Cyrillic and multi-line cells correctly. "- " bullets become "• " and other
// cells starting with = + - @ get a ' so nothing runs as a formula.
export function toCsv(apps) {
  const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
  const cols = [
    ["Company", (a) => a.company],
    ["Role", (a) => a.role],
    ["Status", (a) => STATUSES.find((s) => s.id === a.status)?.label ?? a.status],
    ["Applied", (a) => day(a.appliedAt)],
    ["Interview", (a) => day(a.interviewAt)],
    ["Follow up", (a) => day(a.followUpAt)],
    ["Location", (a) => a.location],
    ["Salary", (a) => a.salary],
    ["Resume", (a) => a.resume?.title],
    ["Fit %", (a) => a.fit?.score],
    ["Link", (a) => a.url],
    ["Notes", (a) => a.notes],
  ];
  const cell = (v) => {
    let s = v == null ? "" : String(v).replace(/\r\n?/g, "\n").replace(/^[-*] /gm, "\u2022 ");
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return /["\t\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "\uFEFF" + [cols.map(([h]) => h), ...apps.map((a) => cols.map(([, get]) => get(a)))].map((r) => r.map(cell).join("\t")).join("\r\n");
}

// toCsv(apps) as UTF-16LE bytes (the BOM \uFEFF becomes FF FE) for the download
export function toCsvBytes(apps) {
  const s = toCsv(apps);
  const bytes = new Uint8Array(s.length * 2);
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    bytes[2 * i] = c & 0xff;
    bytes[2 * i + 1] = c >> 8;
  }
  return bytes;
}
