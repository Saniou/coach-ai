import Link from "next/link";
import { Play } from "lucide-react";
import { getAssessments } from "@/actions/interview";
import PageHeader from "@/components/page-header";
import { Button } from "@/components/ui/button";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performance-chart";
import QuizList from "./_components/quiz-list";

export const metadata = { title: "Interview Prep" };

export default async function InterviewPrepPage() {
  const assessments = await getAssessments();

  return (
    <>
      <PageHeader
        eyebrow="Practice mode"
        title="Interview Preparation"
        description="AI-generated technical quizzes tailored to your industry and skills — in your language."
        actions={
          <Link href="/interview/mock">
            <Button size="lg">
              <Play /> Start quiz
            </Button>
          </Link>
        }
      />
      <div className="space-y-4">
        <StatsCards assessments={assessments} />
        <PerformanceChart assessments={assessments} />
        <QuizList assessments={assessments} />
      </div>
    </>
  );
}
