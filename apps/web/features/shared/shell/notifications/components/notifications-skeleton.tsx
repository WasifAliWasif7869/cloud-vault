import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function NotificationsSkeleton() {
  return (
    <div className="flex flex-col gap-0.5 p-1.5">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex gap-3 py-2.5 ps-4 pe-3">
          <Skeleton className="size-8 rounded-lg" />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="flex justify-between gap-2">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-2.5 w-10" />
            </div>
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
