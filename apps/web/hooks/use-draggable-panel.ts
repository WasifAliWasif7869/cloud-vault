import { useLayoutEffect, useRef } from "react";

const EDGE_MARGIN = 8;

export const useDraggablePanel = () => {
  const panelRef = useRef<HTMLElement | null>(null);
  const handleRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const panelEl = panelRef.current;
    const handleEl = handleRef.current;
    if (!panelEl || !handleEl) return;

    const onDragStart = (event: MouseEvent) => {
      if (event.button !== 0) return;
      if ((event.target as HTMLElement).closest("button, a, input")) return;
      const boundsEl = panelEl.offsetParent as HTMLElement | null;
      if (!boundsEl) return;
      event.preventDefault();

      document.body.style.userSelect = "none";
      const panelOffsets = { x: panelEl.offsetLeft, y: panelEl.offsetTop };
      const mouseDownOffsets = { x: event.pageX, y: event.pageY };
      panelEl.dataset.dragged = "true";
      panelEl.style.right = "auto";
      panelEl.style.bottom = "auto";
      panelEl.style.left = panelOffsets.x + "px";
      panelEl.style.top = panelOffsets.y + "px";

      const onDrag = (e: MouseEvent) => {
        const maxLeft =
          boundsEl.clientWidth - panelEl.offsetWidth - EDGE_MARGIN;
        const maxTop =
          boundsEl.clientHeight - panelEl.offsetHeight - EDGE_MARGIN;
        const nextLeft = e.pageX - mouseDownOffsets.x + panelOffsets.x;
        const nextTop = e.pageY - mouseDownOffsets.y + panelOffsets.y;
        panelEl.style.left =
          Math.min(
            Math.max(nextLeft, EDGE_MARGIN),
            Math.max(maxLeft, EDGE_MARGIN),
          ) + "px";
        panelEl.style.top =
          Math.min(
            Math.max(nextTop, EDGE_MARGIN),
            Math.max(maxTop, EDGE_MARGIN),
          ) + "px";
      };

      const onMouseUp = () => {
        document.body.style.userSelect = "auto";
        document.removeEventListener("mousemove", onDrag);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onDrag);
      document.addEventListener("mouseup", onMouseUp);
    };

    handleEl.addEventListener("mousedown", onDragStart);
    return () => handleEl.removeEventListener("mousedown", onDragStart);
  });

  const setPanelRef = (node: HTMLElement | null) => {
    panelRef.current = node;
  };
  const setHandleRef = (node: HTMLElement | null) => {
    handleRef.current = node;
  };

  return { setPanelRef, setHandleRef };
};
