import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import ResumeDocument from "@/components/resume-document";
import FitWidth from "@/components/fit-width";

// Public, read-only resume (enabled by its owner in the builder: Share).
// Personal data: never indexed by search engines.
const getShared = (shareId) =>
  typeof shareId === "string" && /^[\w-]{10,40}$/.test(shareId)
    ? db.resume.findUnique({ where: { shareId }, select: { title: true, template: true, theme: true, data: true, content: true } })
    : null;

export async function generateMetadata({ params }) {
  const resume = await getShared((await params).shareId);
  const name = resume?.data?.contactInfo?.name;
  return {
    title: resume ? `${name || resume.title} — Resume` : "Resume not found",
    robots: { index: false, follow: false },
  };
}

export default async function SharedResumePage({ params }) {
  const resume = await getShared((await params).shareId);
  if (!resume) notFound();

  return (
    <main className="pb-16 pt-24 md:pt-28">
      {/* A4 page; shrinks to the screen width on phones */}
      <FitWidth width={794} className="mx-auto max-w-[794px] px-3 md:px-0">
        <ResumeDocument data={resume.data} template={resume.template} theme={resume.theme} legacyContent={resume.content} className="shadow-2xl" />
      </FitWidth>
    </main>
  );
}
