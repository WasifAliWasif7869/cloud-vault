import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function ThreadSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-auto flex w-full max-w-3xl grow flex-col gap-6 px-4 py-6"
    >
      {[0, 1].map((turn) => (
        <div key={turn} className="flex flex-col gap-6">
          <Skeleton className="h-10 w-2/5 self-end rounded-2xl" />
          <div className="flex items-start gap-3">
            <Skeleton className="size-7 rounded-lg" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-11/12" />
              <Skeleton className="h-3.5 w-3/5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
