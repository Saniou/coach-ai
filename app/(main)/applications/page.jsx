import { getApplicationOptions, getApplications } from "@/actions/applications";
import PageHeader from "@/components/page-header";
import Board from "./_components/board";

export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const [apps, options] = await Promise.all([getApplications(), getApplicationOptions()]);
  return (
    <>
      <PageHeader
        eyebrow="Job search"
        title="Applications"
        description="Track every application from wishlist to offer. Drag cards between columns and attach the resume and letter you sent."
      />
      <Board initial={apps} options={options} />
    </>
  );
}
