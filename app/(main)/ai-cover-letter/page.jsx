import Link from "next/link";
import { Plus } from "lucide-react";
import { getCoverLetters } from "@/actions/cover-letter";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import CoverLetterList from "./_components/cover-letter-list";

export const metadata = { title: "Cover Letters" };

export default async function CoverLetterPage() {
  const coverLetters = await getCoverLetters();

  return (
    <>
      <PageHeader
        eyebrow="AI writer"
        title="My Cover Letters"
        description="Tailored letters written from your profile and the job description in seconds."
        actions={
          <Link href="/ai-cover-letter/new">
            <Button size="lg">
              <Plus /> Create new
            </Button>
          </Link>
        }
      />
      <CoverLetterList coverLetters={coverLetters} />
    </>
  );
}
