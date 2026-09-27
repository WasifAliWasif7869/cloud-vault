import { DocumentIcon } from "@/features/shared/common/documents/components";
import type { DocumentItem } from "@/features/shared/types/documents";
import { ChevronRight } from "lucide-react";

export default function MoveFolderRow({
  folder,
  isMoving,
  onOpen,
}: {
  folder: DocumentItem;
  isMoving: boolean;
  onOpen: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        disabled={isMoving}
        title={isMoving ? "This folder is being moved" : undefined}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors duration-(--duration-fast) hover:bg-primary/15 focus-visible:bg-primary/15 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
        onClick={onOpen}
      >
        <DocumentIcon document={folder} className="size-6 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-sm text-foreground-strong">
          {folder.name}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {folder.childCount ?? 0}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}
