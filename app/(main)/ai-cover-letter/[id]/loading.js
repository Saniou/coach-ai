import { PageHeaderSkeleton } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading cover letter">
      <PageHeaderSkeleton />
      <div className="space-y-3 rounded-2xl border border-border/60 p-8">
        {Array.from({ length: 12 }, (_, i) => (
          <Skeleton key={i} className="h-4" style={{ width: `${95 - ((i * 13) % 35)}%` }} />
        ))}
      </div>
    </div>
  );
}
