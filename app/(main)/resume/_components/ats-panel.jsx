"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Lightbulb, ScanSearch, XCircle } from "lucide-react";
import { analyzeResume } from "@/actions/ats";
import AILoader from "@/components/ai-loader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import useFetch from "@/hooks/use-fetch";
import { cn } from "@/lib/utils";

const parse = (json) => {
  try {
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

const tone = (n) => (n >= 80 ? "text-success" : n >= 60 ? "text-foreground" : "text-destructive");
const LABELS = { keywords: "Keywords", impact: "Impact", structure: "Structure", clarity: "Clarity" };

export default function AtsPanel({ resumeId, content, saved }) {
  const initial = parse(saved);
  const [job, setJob] = useState(initial?.jobDescription ?? "");
  const { loading, fn: analyze, data } = useFetch(analyzeResume);
  const [result, setResult] = useState(initial);
  useEffect(() => {
    if (data?.error) toast.error(data.error); // a failed run keeps the previous result
    else if (data) setResult(data);
  }, [data]);

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className="glass space-y-4 p-5">
        <div>
          <h3 className="font-display text-lg">Job description</h3>
          <p className="text-sm text-muted-foreground">
            Paste the vacancy to check keyword match. Leave empty for a general ATS check. The analysis uses the resume as it is in the
            editor now, saved or not.
          </p>
        </div>
        <Textarea
          value={job}
          onChange={(e) => setJob(e.target.value)}
          maxLength={10000}
          className="min-h-64"
          placeholder="We are looking for a Senior Frontend Engineer with React, TypeScript..."
          aria-label="Job description"
        />
        <Button className="w-full" disabled={loading} onClick={() => analyze(resumeId, { content, jobDescription: job })}>
          <ScanSearch /> {loading ? "Analysing…" : result ? "Analyse again" : "Analyse resume"}
        </Button>
      </section>

      <section aria-live="polite" className="min-w-0">
        {loading ? (
          <AILoader
            title="Running ATS analysis"
            steps={["Parsing resume", "Extracting keywords", "Comparing with the job", "Writing suggestions"]}
          />
        ) : !result ? (
          <div className="glass grid h-full min-h-64 place-items-center p-8 text-center">
            <div>
              <ScanSearch className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-display text-xl">No analysis yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Get a score, missing keywords and concrete fixes.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-up">
            <div className="glass flex flex-col gap-6 p-5 sm:flex-row sm:items-center">
              <div
                className="grid h-28 w-28 shrink-0 place-items-center rounded-full"
                style={{ background: `conic-gradient(hsl(var(--primary)) ${result.score * 3.6}deg, hsl(var(--muted)) 0deg)` }}
                role="img"
                aria-label={`ATS score ${result.score} out of 100`}
              >
                <div className="grid h-[92px] w-[92px] place-items-center rounded-full bg-background">
                  <span className={cn("font-display text-3xl", tone(result.score))}>{result.score}</span>
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <p className="label">ATS score{result.jobDescription ? " · vs job description" : " · general"}</p>
                <p className="text-sm">{result.verdict}</p>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  {Object.entries(result.breakdown ?? {}).map(([k, v]) => (
                    <div key={k}>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{LABELS[k] ?? k}</span>
                        <span className={tone(v)}>{v}</span>
                      </div>
                      <div className="mt-1 h-1 bg-muted">
                        <div className="h-full bg-foreground" style={{ width: `${v}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {[
                ["Matched keywords", result.matchedKeywords, CheckCircle2, "text-success"],
                ["Missing keywords", result.missingKeywords, XCircle, "text-destructive"],
              ].map(([title, words, Icon, color]) => (
                <div key={title} className="glass p-5">
                  <h4 className="label mb-3 flex items-center gap-2">
                    <Icon className={cn("h-3.5 w-3.5", color)} /> {title} · {words?.length ?? 0}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {words?.length ? (
                      words.map((w) => (
                        <span key={w} className="border border-border px-2 py-0.5 text-xs">
                          {w}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="glass p-5">
              <h4 className="label mb-3 flex items-center gap-2">
                <Lightbulb className="h-3.5 w-3.5" /> Suggestions
              </h4>
              <ol className="space-y-4">
                {result.suggestions?.map((s, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="text-sm">
                        <span className="label mr-2">{s.section}</span>
                        {s.issue}
                      </p>
                      <p className="mt-1 border-l-2 border-foreground/40 pl-3 text-sm text-muted-foreground">{s.fix}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <p className="text-right text-xs text-muted-foreground">
              Analysed {new Date(result.analyzedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
