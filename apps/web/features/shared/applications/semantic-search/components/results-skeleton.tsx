import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function ResultsSkeleton() {
  return (
    <div
      aria-hidden
      className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border"
    >
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex items-start gap-3 px-4 py-3">
          <Skeleton className="size-12 rounded-md" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-48" />
            <Skeleton className="h-3 w-32" />
            <Skeleton className="mt-1 h-3 w-64" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Skeleton className="h-5 w-24 rounded-4xl" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}
