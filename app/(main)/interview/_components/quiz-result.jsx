"use client";

import { CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function QuizResult({ result, hideStartNew = false, onStartNew }) {
  if (!result) return null;

  const score = result.quizScore;
  const correct = result.questions.filter((q) => q.isCorrect).length;
  const tone = score >= 80 ? "text-success" : score >= 50 ? "text-foreground" : "text-destructive";
  // conic ring that fills to the score
  const ring = `conic-gradient(hsl(var(--primary)) ${score * 3.6}deg, hsl(var(--muted)) 0deg)`;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-border/60 bg-card/60 p-6 text-center sm:flex-row sm:text-left">
        <div className="grid h-28 w-28 shrink-0 place-items-center rounded-full p-2" style={{ background: ring }}>
          <div className="grid h-full w-full place-items-center rounded-full bg-background">
            <span className={cn("text-2xl font-bold", tone)}>{score.toFixed(0)}%</span>
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="flex items-center justify-center gap-2 text-2xl font-bold sm:justify-start">
            <Trophy className="h-6 w-6 text-foreground" /> Quiz results
          </h2>
          <p className="text-muted-foreground">
            {correct} of {result.questions.length} correct
          </p>
        </div>
      </div>

      {result.improvementTip && (
        <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p className="leading-relaxed">{result.improvementTip}</p>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-semibold">Question review</h3>
        {result.questions.map((q, i) => (
          <div
            key={i}
            className={cn(
              "space-y-2 rounded-xl border p-4",
              q.isCorrect ? "border-success/20" : "border-destructive/25"
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">
                <span className="mr-2 font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                {q.question}
              </p>
              {q.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-label="Correct" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-destructive" aria-label="Incorrect" />
              )}
            </div>
            <div className="space-y-0.5 text-sm">
              <p className="text-muted-foreground">
                Your answer: <span className={q.isCorrect ? "text-success" : "text-destructive"}>{q.userAnswer}</span>
              </p>
              {!q.isCorrect && (
                <p className="text-muted-foreground">
                  Correct answer: <span className="text-success">{q.answer}</span>
                </p>
              )}
            </div>
            <p className="rounded-lg bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">{q.explanation}</p>
          </div>
        ))}
      </div>

      {!hideStartNew && (
        <Button size="lg" onClick={onStartNew} className="w-full">
          <RotateCcw /> Start new quiz
        </Button>
      )}
    </div>
  );
}
