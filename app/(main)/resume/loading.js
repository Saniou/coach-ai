import { PageHeaderSkeleton } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading resume">
      <PageHeaderSkeleton />
      <Skeleton className="h-11 w-64 rounded-xl" />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-11 rounded-xl" />
        ))}
      </div>
      <Skeleton className="mt-4 h-32 rounded-xl" />
      <Skeleton className="mt-4 h-48 rounded-2xl" />
    </div>
  );
}
