import { notFound } from "next/navigation";
import { getCoverLetter } from "@/actions/cover-letter";
import PageHeader from "@/components/page-header";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function CoverLetterDetailPage({ params }) {
  const { id } = await params;
  const coverLetter = await getCoverLetter(id);
  if (!coverLetter) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        back={{ href: "/ai-cover-letter", label: "Back to cover letters" }}
        title={coverLetter.jobTitle}
        description={`at ${coverLetter.companyName}`}
      />
      <CoverLetterPreview content={coverLetter.content} />
    </div>
  );
}
