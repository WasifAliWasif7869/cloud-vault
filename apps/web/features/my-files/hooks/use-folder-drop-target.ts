import { useMoveDocuments } from "@/features/shared/hooks/use-move-documents";
import { useDocumentDrag } from "@/stores/use-document-drag";
import { type DragEvent, useRef, useState } from "react";
import {
  canDropInto,
  DOCUMENT_DRAG_TYPE,
  type DropTarget,
  SPRING_LOAD_DELAY,
} from "../lib/document-drag";

export function useFolderDropTarget(
  target: DropTarget & { enabled?: boolean },
  onSpringOpen?: () => void,
) {
  const [isOver, setIsOver] = useState(false);
  const springTimer = useRef<number | null>(null);
  const { move } = useMoveDocuments();

  const cancelSpring = () => {
    if (springTimer.current !== null) window.clearTimeout(springTimer.current);
    springTimer.current = null;
  };

  const isAcceptedDrag = (e: DragEvent) =>
    target.enabled !== false &&
    e.dataTransfer.types.includes(DOCUMENT_DRAG_TYPE) &&
    canDropInto(useDocumentDrag.getState().items, target);

  const onDragEnter = (e: DragEvent<HTMLElement>) => {
    if (!isAcceptedDrag(e)) return;
    e.preventDefault();
    setIsOver(true);
    if (!onSpringOpen || springTimer.current !== null) return;
    springTimer.current = window.setTimeout(() => {
      springTimer.current = null;
      setIsOver(false);
      onSpringOpen();
    }, SPRING_LOAD_DELAY);
  };

  const onDragOver = (e: DragEvent<HTMLElement>) => {
    if (!isAcceptedDrag(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDragLeave = (e: DragEvent<HTMLElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    cancelSpring();
    setIsOver(false);
  };

  const onDrop = (e: DragEvent<HTMLElement>) => {
    cancelSpring();
    setIsOver(false);
    if (!isAcceptedDrag(e)) return;
    e.preventDefault();
    e.stopPropagation();
    const items = useDocumentDrag.getState().items;
    useDocumentDrag.getState().clear();
    void move({
      documentIds: items.map((item) => item.documentId),
      targetParentId: target.parentId,
    });
  };

  return {
    isOver,
    dropHandlers: { onDragEnter, onDragOver, onDragLeave, onDrop },
  };
}
