import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function EventCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/50",
        className
      )}
    >
      <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-4 w-14" />
        </div>
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-4 w-full max-w-[180px]" />
        <Skeleton className="h-3.5 w-3/4 max-w-[140px]" />
        <Skeleton className="h-3.5 w-16" />
      </div>
    </div>
  );
}
