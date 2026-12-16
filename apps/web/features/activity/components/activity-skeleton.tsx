import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function ActivitySkeleton() {
  return (
    <div aria-hidden className="grow overflow-hidden bg-background px-4 py-5">
      <div className="mx-auto flex max-w-3xl flex-col">
        <Skeleton className="mx-1 mb-2 h-4 w-28" />
        <div className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-start gap-3 px-4 py-3">
              <Skeleton className="size-9 rounded-lg" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3.5 w-56" />
                <Skeleton className="h-3 w-40" />
              </div>
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
