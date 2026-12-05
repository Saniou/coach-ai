import { notFound } from "next/navigation";
import { getResume } from "@/actions/resume";
import ResumeBuilder from "../_components/resume-builder";

export async function generateMetadata({ params }) {
  const resume = await getResume((await params).id);
  return { title: resume?.title ?? "Resume" };
}

export default async function ResumeEditPage({ params }) {
  const resume = await getResume((await params).id);
  if (!resume) notFound();
  // key: switching resumes in the sub-menu starts a fresh form, not the old one's state
  return <ResumeBuilder key={resume.id} resume={resume} />;
}
