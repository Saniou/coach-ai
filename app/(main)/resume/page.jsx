import { getResume } from "@/actions/resume";
import ResumeBuilder from "./_components/resume-builder";

export const metadata = { title: "Resume Builder" };

export default async function ResumePage() {
  const resume = await getResume();
  return <ResumeBuilder initialContent={resume?.content} />;
}
