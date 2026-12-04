import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden rounded-lg bg-muted/70 shimmer", className)}
      {...props}
    />
  );
}
