import PageHeader from "@/components/page-header";
import Quiz from "../_components/quiz";

export const metadata = { title: "Mock Interview" };

export default function MockInterviewPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        back={{ href: "/interview", label: "Back to interview prep" }}
        title="Mock Interview"
        description="10 industry-specific questions. Pick a language and go."
      />
      <Quiz />
    </div>
  );
}
