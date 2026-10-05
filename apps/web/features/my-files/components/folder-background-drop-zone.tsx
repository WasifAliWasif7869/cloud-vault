import { useCurrentFolderTrail } from "@/features/shared/hooks/use-folder-destination";
import { useDocumentDrag } from "@/stores/use-document-drag";
import { usePathname } from "next/navigation";
import type { PropsWithChildren } from "react";
import { useDocumentFilters } from "../hooks/use-documents-filters";
import { useDocumentsSection } from "../hooks/use-documents-section";
import { useFolderDropTarget } from "../hooks/use-folder-drop-target";

export default function FolderBackgroundDropZone({
  children,
}: PropsWithChildren) {
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  const { isTrashed, isRecent } = useDocumentsSection();
  const origin = useDocumentDrag((state) => state.origin);
  const currentTrail = useCurrentFolderTrail();
  const { isOver, dropHandlers } = useFolderDropTarget({
    parentId: filters.parentId ?? null,
    enabled: !isTrashed && !isRecent && !!origin && origin !== pathname,
    uploadTrail: !isTrashed && !isRecent ? currentTrail : undefined,
  });

  return (
    <div
      data-drop-over={isOver || undefined}
      className="flex min-h-0 grow flex-col rounded-md transition-shadow duration-(--duration-fast) data-drop-over:not-has-[[data-drop-over]]:shadow-[inset_0_0_0_2px_var(--color-primary)]"
      {...dropHandlers}
    >
      {children}
    </div>
  );
}
