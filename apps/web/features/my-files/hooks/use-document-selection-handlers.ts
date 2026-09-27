import { useDocumentSelection } from "@/stores/use-document-selection";
import { MouseEvent } from "react";
import { useSelectionLocation } from "./use-selection-location";

export function useDocumentSelectionHandlers(
  documentId: string,
  orderedIds: string[],
) {
  const location = useSelectionLocation();
  const isSelected = useDocumentSelection(
    (state) => state.byLocation[location]?.ids.has(documentId) ?? false,
  );
  const isCursor = useDocumentSelection(
    (state) => state.byLocation[location]?.cursorId === documentId,
  );

  const handleClick = (e: MouseEvent) => {
    e.stopPropagation();
    const { selectOnly, toggle, selectRange } = useDocumentSelection.getState();
    const additive = e.ctrlKey || e.metaKey;
    if (e.shiftKey) selectRange(location, documentId, orderedIds, additive);
    else if (additive) toggle(location, documentId);
    else selectOnly(location, documentId);
  };

  const handleContextMenu = () => {
    const { byLocation, selectOnly } = useDocumentSelection.getState();
    if (!byLocation[location]?.ids.has(documentId)) {
      selectOnly(location, documentId);
    }
  };

  return { isSelected, isCursor, handleClick, handleContextMenu };
}
