import { Skeleton } from "@cloudvault/ui/components/skeleton";

export default function PaymentFormSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-14 rounded-[10px]" />
        <Skeleton className="h-14 rounded-[10px]" />
        <Skeleton className="h-14 rounded-[10px]" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 rounded-[10px]" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-10 rounded-[10px]" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-12" />
          <Skeleton className="h-10 rounded-[10px]" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 rounded-[10px]" />
      </div>
    </div>
  );
}
