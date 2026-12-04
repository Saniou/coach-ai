"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Markdown renderer only, loaded in the browser (the full editor isn't needed to read).
const Markdown = dynamic(() => import("@uiw/react-md-editor").then((m) => m.default.Markdown), {
  ssr: false,
  loading: () => (
    <div className="space-y-3">
      {Array.from({ length: 10 }, (_, i) => (
        <Skeleton key={i} className="h-4" style={{ width: `${95 - ((i * 13) % 35)}%` }} />
      ))}
    </div>
  ),
});

export default function CoverLetterPreview({ content }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="glass relative rounded-2xl p-6 md:p-10 animate-fade-up">
      <Button variant="outline" size="sm" onClick={copy} className="absolute right-4 top-4">
        {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
      </Button>
      <div data-color-mode="dark" className="prose-invert max-w-none pt-6 leading-relaxed">
        <Markdown source={content} />
      </div>
    </div>
  );
}
