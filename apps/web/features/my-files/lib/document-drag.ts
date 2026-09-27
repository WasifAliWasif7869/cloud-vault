import type { DraggedDocument } from "@/stores/use-document-drag";

export const DOCUMENT_DRAG_TYPE = "application/x-cloudvault-documents";
export const SPRING_LOAD_DELAY = 800;

export interface DropTarget {
  parentId: string | null;
  source?: DraggedDocument["source"];
  connectorId?: string | null;
}

export const isSingleLocation = (items: DraggedDocument[]) => {
  const [first] = items;
  return items.every(
    (item) =>
      item.source === first?.source && item.connectorId === first?.connectorId,
  );
};

export const canDropInto = (items: DraggedDocument[], target: DropTarget) => {
  const [first] = items;
  if (!first || !isSingleLocation(items)) return false;
  if (target.source && target.source !== first.source) return false;
  if (
    target.connectorId !== undefined &&
    target.connectorId !== first.connectorId
  ) {
    return false;
  }
  if (target.parentId === null) return true;
  return items.every(
    (item) =>
      item.documentId !== target.parentId && item.parentId !== target.parentId,
  );
};

export const setMultiDragPreview = (
  dataTransfer: DataTransfer,
  count: number,
) => {
  if (count < 2) return;
  const preview = document.createElement("div");
  preview.textContent = `${count} items`;
  preview.className =
    "fixed -top-96 left-0 rounded-full bg-primary px-3 py-1 text-sm font-medium text-primary-foreground shadow-window";
  document.body.appendChild(preview);
  dataTransfer.setDragImage(preview, -8, -8);
  requestAnimationFrame(() => preview.remove());
};
