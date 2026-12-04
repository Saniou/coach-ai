import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-xl space-y-4">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-full" />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-11 rounded-xl" />
      ))}
      <Skeleton className="h-32 rounded-xl" />
    </div>
  );
}
