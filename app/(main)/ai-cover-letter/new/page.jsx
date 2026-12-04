import PageHeader from "@/components/page-header";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export const metadata = { title: "New Cover Letter" };

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        back={{ href: "/ai-cover-letter", label: "Back to cover letters" }}
        title="Create Cover Letter"
        description="Paste the job description — we'll match it with your experience and skills."
      />
      <CoverLetterGenerator />
    </div>
  );
}
