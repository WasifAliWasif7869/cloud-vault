import { useDocumentSelection } from "@/stores/use-document-selection";
import { MouseEvent } from "react";

export function useDocumentSelectionHandlers(
  documentId: string,
  orderedIds: string[],
) {
  const isSelected = useDocumentSelection((state) =>
    state.ids.has(documentId),
  );

  const handleClick = (e: MouseEvent) => {
    e.stopPropagation();
    const { selectOnly, toggle, selectRange } =
      useDocumentSelection.getState();
    if (e.shiftKey) selectRange(documentId, orderedIds);
    else if (e.ctrlKey || e.metaKey) toggle(documentId);
    else selectOnly(documentId);
  };

  const handleContextMenu = () => {
    const { ids, selectOnly } = useDocumentSelection.getState();
    if (!ids.has(documentId)) selectOnly(documentId);
  };

  return { isSelected, handleClick, handleContextMenu };
}
