import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function SessionsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3"
        >
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-56" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-7 w-20 rounded-[12px]" />
        </div>
      ))}
    </div>
  );
}
