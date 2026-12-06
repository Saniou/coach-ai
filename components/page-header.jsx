import Link from "next/link";
import { ArrowLeft } from "lucide-react";

// One header for every app page (was copy-pasted with drifting paddings).
export default function PageHeader({ eyebrow, title, description, back, actions }) {
  return (
    <div className="mb-10 space-y-4 border-b border-border pb-8 animate-fade-up">
      {back && (
        <Link
          href={back.href}
          className="label inline-flex items-center gap-2 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          {eyebrow && (
            <p className="label">— {eyebrow}</p>
          )}
          <h1 className="gradient-title text-4xl md:text-5xl lg:text-6xl">{title}</h1>
          {description && <p className="max-w-2xl text-muted-foreground md:text-lg">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end">{actions}</div>}
      </div>
    </div>
  );
}

// Matching placeholder for loading.js files.
export function PageHeaderSkeleton() {
  return (
    <div className="mb-8 space-y-3">
      <div className="h-4 w-28 bg-muted/70 shimmer" />
      <div className="h-12 w-2/3 max-w-xl rounded-xl bg-muted/70 shimmer" />
      <div className="h-5 w-1/2 max-w-md rounded-lg bg-muted/70 shimmer" />
    </div>
  );
}
