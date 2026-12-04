import { Brain, Target, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StatsCards({ assessments = [] }) {
  const count = assessments.length;
  const average = count ? assessments.reduce((s, a) => s + a.quizScore, 0) / count : 0;
  const totalQuestions = assessments.reduce((s, a) => s + a.questions.length, 0);
  // assessments are ordered oldest -> newest, so the latest is the last one
  const latest = assessments.at(-1)?.quizScore ?? 0;

  const stats = [
    { label: "Average Score", value: `${average.toFixed(1)}%`, hint: `Across ${count} quizzes`, icon: Trophy },
    { label: "Questions Practiced", value: totalQuestions, hint: "Total answered", icon: Brain },
    { label: "Latest Score", value: `${latest.toFixed(1)}%`, hint: "Most recent quiz", icon: Target },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map(({ label, value, hint, icon: Icon }, i) => (
        <Card key={label} className="glow-border animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10">
              <Icon className="h-4 w-4 text-primary" />
            </span>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tracking-tight">{value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
