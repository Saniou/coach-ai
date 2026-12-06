"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AILoader from "@/components/ai-loader";
import { generateCoverLetter } from "@/actions/cover-letter";
import useFetch from "@/hooks/use-fetch";
import { coverLetterSchema } from "@/app/lib/schema";

const STEPS = [
  "Reading the job description…",
  "Matching it with your experience…",
  "Drafting the letter…",
  "Polishing tone and structure…",
];

function Field({ id, label, error, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error.message}</p>}
    </div>
  );
}

export default function CoverLetterGenerator() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(coverLetterSchema) });
  const { loading, fn: generate, data: letter } = useFetch(generateCoverLetter);

  useEffect(() => {
    if (letter) {
      toast.success("Cover letter generated!");
      router.push(`/ai-cover-letter/${letter.id}`);
    }
  }, [letter, router]);

  // keep the loader up while we navigate to the new letter
  if (loading || letter) return <AILoader title="Writing your cover letter" steps={STEPS} lines={7} />;

  return (
    <Card className="glow-border animate-fade-up">
      <CardContent className="pt-4 md:pt-6">
        <form onSubmit={handleSubmit(generate)} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="companyName" label="Company name" error={errors.companyName}>
              <Input id="companyName" placeholder="e.g. Google" {...register("companyName")} />
            </Field>
            <Field id="jobTitle" label="Job title" error={errors.jobTitle}>
              <Input id="jobTitle" placeholder="e.g. Senior Frontend Engineer" {...register("jobTitle")} />
            </Field>
          </div>
          <Field id="jobDescription" label="Job description" error={errors.jobDescription}>
            <Textarea
              id="jobDescription"
              placeholder="Paste the full job description here"
              className="min-h-48"
              {...register("jobDescription")}
            />
          </Field>
          <Button type="submit" size="lg" className="w-full sm:w-auto sm:float-right">
            <Sparkles /> Generate cover letter
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
