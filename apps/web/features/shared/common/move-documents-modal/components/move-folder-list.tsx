import { Skeleton } from "@cloudvault/ui/components/skeleton";
import type { DocumentItem } from "@/features/shared/types/documents";
import { FolderOpenIcon } from "lucide-react";
import type { PropsWithChildren } from "react";

export default function MoveFolderList({
  folders,
  isPending,
  emptyLabel = "No subfolders. You can move the items here.",
  children,
}: PropsWithChildren<{
  folders: DocumentItem[] | undefined;
  isPending: boolean;
  emptyLabel?: string;
}>) {
  if (isPending) {
    return (
      <div
        aria-hidden
        className="flex h-64 flex-col gap-1 rounded-lg border border-border bg-card p-2"
      >
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-8 w-full" />
        ))}
      </div>
    );
  }

  if (!folders?.length) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-card text-center">
        <FolderOpenIcon className="size-6 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{emptyLabel}</span>
      </div>
    );
  }

  return (
    <ul className="h-64 overflow-y-auto rounded-lg border border-border bg-card divide-y divide-border">
      {children}
    </ul>
  );
}
