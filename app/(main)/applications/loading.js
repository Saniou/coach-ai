import { PageHeaderSkeleton } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading applications">
      <PageHeaderSkeleton />
      <Skeleton className="mb-6 h-16 max-w-xl" />
      <div className="grid grid-cols-5 gap-3 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-[420px] min-w-[180px]" />
        ))}
      </div>
    </div>
  );
}
