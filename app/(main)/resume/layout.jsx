import { getResumes } from "@/actions/resume";
import ResumeNav from "./_components/resume-nav";

// Resume section shell: sub-menu with all resumes + the open page.
export default async function ResumeLayout({ children }) {
  const resumes = await getResumes();

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
      <ResumeNav resumes={resumes} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
