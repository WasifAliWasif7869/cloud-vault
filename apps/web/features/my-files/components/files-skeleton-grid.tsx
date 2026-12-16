import { Skeleton } from "@cloudvault/ui/components/skeleton";

const SKELETON_COUNT = 24;

export default function FilesSkeletonGrid() {
  return (
    <div className="grid grow grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-1 p-2">
      {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
        <div
          key={index}
          className="flex h-fit max-h-32 flex-col items-center gap-1 overflow-hidden rounded-md p-2"
        >
          <Skeleton className="size-15 rounded-md" />
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-2.5 w-8" />
        </div>
      ))}
    </div>
  );
}
