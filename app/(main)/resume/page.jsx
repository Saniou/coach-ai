import Link from "next/link";
import { getResumes } from "@/actions/resume";
import PageHeader from "@/components/page-header";
import ResumeDocument from "@/components/resume-document";
import { RESUME_TEMPLATES, SAMPLE_RESUME, getTemplate, hasContent } from "@/lib/resume-templates";
import { NewResumeButton } from "./_components/resume-nav";

export const metadata = { title: "Resumes" };

export default async function ResumesPage() {
  const resumes = await getResumes({ withData: true });

  return (
    <>
      <PageHeader
        eyebrow="ATS-friendly"
        title="Resumes"
        description={`Keep a version per role. Each resume has its own content, one of ${RESUME_TEMPLATES.length} designs and its own colours.`}
        actions={<NewResumeButton variant="default" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {resumes.map((r) => {
          const empty = !hasContent(r.data) && !r.content;
          return (
            <Link
              key={r.id}
              href={`/resume/${r.id}`}
              className="glass group flex min-w-0 flex-col gap-5 p-5 transition-colors hover:border-muted-foreground"
            >
              {/* live thumbnail: the actual page at 30% (794px → 238px), fits the narrowest card */}
              <div className="grid place-items-center overflow-hidden bg-white/[0.03] py-5">
                <div className="relative h-[260px] w-[238px] overflow-hidden bg-white shadow-xl transition-transform duration-300 group-hover:-translate-y-1">
                  <ResumeDocument
                    data={empty ? SAMPLE_RESUME : r.data}
                    legacyContent={empty ? undefined : r.content}
                    template={r.template}
                    theme={r.theme}
                    className={`pointer-events-none absolute left-0 top-0 origin-top-left scale-[0.3] ${empty ? "opacity-40" : ""}`}
                  />
                </div>
              </div>
              <div>
                <p className="label flex justify-between gap-2">
                  <span>{getTemplate(r.template).name}</span>
                  {r.atsScore != null && <span className="text-foreground">ATS {Math.round(r.atsScore)}</span>}
                </p>
                <h2 className="mt-1 truncate font-display text-xl">{r.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Edited {r.updatedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            </Link>
          );
        })}
        {!resumes.length && (
          <div className="glass col-span-full p-12 text-center">
            <p className="font-display text-2xl">No resumes yet</p>
            <p className="mx-auto mt-2 max-w-md text-muted-foreground">
              Create your first one — fill in the form, pick one of {RESUME_TEMPLATES.length} designs and download a PDF.
            </p>
            <NewResumeButton variant="default" className="mx-auto mt-6 w-fit">Create resume</NewResumeButton>
          </div>
        )}
      </div>
    </>
  );
}
