"use client";

import { useState } from "react";
import { format } from "date-fns";
import { ChevronRight, ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import QuizResult from "./quiz-result";

const scoreTone = (s) => (s >= 80 ? "text-success bg-success/10" : s >= 50 ? "text-foreground bg-foreground/10" : "text-destructive bg-destructive/10");

export default function QuizList({ assessments = [] }) {
  const [selected, setSelected] = useState(null);
  const newestFirst = [...assessments].reverse();

  return (
    <>
      <Card className="animate-fade-up [animation-delay:240ms]">
        <CardHeader>
          <CardTitle className="text-xl">Recent Quizzes</CardTitle>
          <CardDescription>Click a quiz to review every answer</CardDescription>
        </CardHeader>
        <CardContent>
          {newestFirst.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-12 text-center">
              <ClipboardList className="h-8 w-8 text-muted-foreground" />
              <p className="text-muted-foreground">No quizzes yet — start your first one above.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {newestFirst.map((a, i) => (
                <li key={a.id}>
                  <button
                    onClick={() => setSelected(a)}
                    className="group flex w-full items-center gap-4 rounded-xl border border-border/60 bg-background/30 p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/40"
                  >
                    <span className={cn("grid h-12 w-14 shrink-0 place-items-center rounded-lg font-mono text-sm font-semibold", scoreTone(a.quizScore))}>
                      {Math.round(a.quizScore)}%
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">Quiz #{newestFirst.length - i}</span>
                      <span className="block text-xs text-muted-foreground">
                        {format(new Date(a.createdAt), "dd MMM yyyy, HH:mm")}
                      </span>
                      {a.improvementTip && (
                        <span className="mt-1 line-clamp-1 block text-sm text-muted-foreground">{a.improvementTip}</span>
                      )}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogTitle className="sr-only">Quiz review</DialogTitle>
          <QuizResult result={selected} hideStartNew />
        </DialogContent>
      </Dialog>
    </>
  );
}
