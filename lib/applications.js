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
  const date = input.appliedAt ? new Date(input.appliedAt) : null;
  return {
    company,
    role,
    status: isStatus(input.status) ? input.status : "APPLIED",
    url: url && /^https?:\/\//i.test(url) ? url : null, // only http(s) links are rendered as <a>
    location: str(input.location, 120),
    salary: str(input.salary, 60),
    notes: str(input.notes, 5000),
    appliedAt: date && !Number.isNaN(date.getTime()) ? date : null,
    resumeId: str(input.resumeId, 40),
    coverLetterId: str(input.coverLetterId, 40),
  };
}
