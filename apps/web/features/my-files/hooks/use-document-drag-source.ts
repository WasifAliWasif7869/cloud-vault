import type { DocumentItem } from "@/features/shared/types/documents";
import { useDocumentDrag } from "@/stores/use-document-drag";
import { useDocumentSelection } from "@/stores/use-document-selection";
import { usePathname } from "next/navigation";
import type { DragEvent } from "react";
import { DOCUMENT_DRAG_TYPE, setMultiDragPreview } from "../lib/document-drag";
import { useDocumentsSection } from "./use-documents-section";
import { useGetDocuments } from "./use-get-documents";
import { useSelectionLocation } from "./use-selection-location";

export function useDocumentDragSource(document: DocumentItem) {
  const location = useSelectionLocation();
  const pathname = usePathname();
  const { isTrashed, isRecent } = useDocumentsSection();
  const { data } = useGetDocuments();
  const isDraggable =
    !isTrashed &&
    !isRecent &&
    (!document.status || document.status === "ready");

  const onDragStart = (e: DragEvent<HTMLElement>) => {
    const { byLocation, selectOnly } = useDocumentSelection.getState();
    const selected = byLocation[location]?.ids;
    const isPartOfSelection = selected?.has(document.documentId) ?? false;
    if (!isPartOfSelection) selectOnly(location, document.documentId);

    const ids = new Set(isPartOfSelection ? selected : [document.documentId]);
    const items = (data?.data.files ?? [document])
      .filter((file) => ids.has(file.documentId))
      .map(({ documentId, type, source, connectorId, parentId }) => ({
        documentId,
        type,
        source,
        connectorId,
        parentId,
      }));

    useDocumentDrag.getState().start(items, pathname);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(
      DOCUMENT_DRAG_TYPE,
      JSON.stringify(items.map((item) => item.documentId)),
    );
    setMultiDragPreview(e.dataTransfer, items.length);
    window.addEventListener("drop", useDocumentDrag.getState().clear, {
      once: true,
    });
  };

  return {
    draggable: isDraggable || undefined,
    onDragStart: isDraggable ? onDragStart : undefined,
    onDragEnd: isDraggable ? useDocumentDrag.getState().clear : undefined,
  };
}
