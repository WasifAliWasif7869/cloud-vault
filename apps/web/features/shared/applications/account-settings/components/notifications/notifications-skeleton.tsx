import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function NotificationsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      {[0, 1].map((card) => (
        <div
          key={card}
          className="flex flex-col rounded-lg border border-border bg-muted/40"
        >
          <div className="flex flex-col gap-1.5 border-b border-border p-3">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-56" />
          </div>
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3 p-3">
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3 w-64" />
              </div>
              <Skeleton className="h-[18px] w-8 rounded-full" />
              <Skeleton className="ml-6 h-[18px] w-8 rounded-full" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
