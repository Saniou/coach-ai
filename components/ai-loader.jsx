"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Full-card loader for slow AI generations (5-20s). Cycles through `steps`
 * so the wait reads as progress instead of a frozen spinner.
 */
export default function AILoader({ title, steps = [], lines = 4, className }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (steps.length < 2) return;
    const id = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 2600);
    return () => clearInterval(id);
  }, [steps.length]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("glass glow-border rounded-2xl p-6 md:p-8 animate-fade-up", className)}
    >
      <div className="flex items-center gap-4">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <span className="absolute inset-1 animate-spin rounded-full border-2 border-primary/20 border-t-primary [animation-duration:1.2s]" />
          <Sparkles className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold">{title}</p>
          {steps.length > 0 && (
            <p key={step} className="truncate text-sm text-muted-foreground animate-fade-up">
              {steps[step]}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-white to-transparent animate-progress-indeterminate" />
      </div>

      <div className="mt-6 space-y-3">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className="h-4" style={{ width: `${92 - ((i * 17) % 40)}%` }} />
        ))}
      </div>
    </div>
  );
}
