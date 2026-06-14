import {
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";

// Shared monotonic counter across every window instance — each focus grabs the
// next-highest value, so the clicked window jumps above all others. Starts above
// the base `z-10` on the window so the first focus always wins.
let topZIndex = 10;

export type ResizeDirection = "t" | "b" | "l" | "r" | "tr" | "tl" | "br" | "bl";

interface UseResizableWindowOptions {
  minWidth: number;
  minHeight: number;
}

export const useResizableWindow = ({
  minWidth,
  minHeight,
}: UseResizableWindowOptions) => {
  const draggingRef = useRef<HTMLElement | null>(null);
  const windowRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const windowEl = windowRef.current;
    const el = draggingRef.current;
    if (!windowEl) return;

    const bringToFront = () => {
      windowEl.style.zIndex = String(++topZIndex);
    };
    bringToFront();
    windowEl.addEventListener("mousedown", bringToFront);

    el?.addEventListener("mousedown", (event) => {
      // Maximized windows are pinned to fill the container — don't drag them.
      if (windowEl.dataset.maximized) return;

      document.body.style.userSelect = "none";
      const windowOffsets = {
        x: windowEl.offsetLeft,
        y: windowEl.offsetTop,
      };
      const mouseDownOffsets = {
        x: event.pageX,
        y: event.pageY,
      };

      const onDrag = (e: MouseEvent) => {
        const possibleLeft = Math.max(
          e.pageX - mouseDownOffsets.x + windowOffsets.x,
          0,
        );

        const possibleTop = Math.max(
          e.pageY - mouseDownOffsets.y + windowOffsets.y,
          0,
        );
        const newLeft = Math.min(possibleLeft, window.innerWidth - 50);
        const newTop = Math.min(possibleTop, window.innerHeight - 50);
        windowEl.style.left = newLeft + "px";
        windowEl.style.top = newTop + "px";
      };

      const onMouseUp = () => {
        document.body.style.userSelect = "auto";
        document.removeEventListener("mousemove", onDrag);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onDrag);
      document.addEventListener("mouseup", onMouseUp);
    });
  }, []);

  const setDraggingRef = (node: HTMLElement | null) => {
    draggingRef.current = node;
  };
  const setWindowRef = (node: HTMLElement | null) => {
    windowRef.current = node;
  };

  const startResize =
    (direction: ResizeDirection) => (event: ReactMouseEvent) => {
      const windowEl = windowRef.current;
      if (!windowEl || windowEl.dataset.maximized) return;
      // Don't let the resize also start a drag / select text.
      event.preventDefault();

      document.body.style.userSelect = "none";
      const start = {
        x: event.pageX,
        y: event.pageY,
        width: windowEl.offsetWidth,
        height: windowEl.offsetHeight,
        left: windowEl.offsetLeft,
        top: windowEl.offsetTop,
      };

      const onResize = (e: MouseEvent) => {
        const dx = e.pageX - start.x;
        const dy = e.pageY - start.y;

        // Right/Bottom grow toward the mouse; the opposite (left/top) edge is
        // anchored, so we only touch width/height.
        if (direction.includes("r")) {
          windowEl.style.width = Math.max(minWidth, start.width + dx) + "px";
        }
        if (direction.includes("b")) {
          windowEl.style.height =
            Math.max(minHeight, start.height + dy) + "px";
        }
        // Left/Top drag the near edge, so we also shift left/top to keep the far
        // edge anchored — even when clamped at the minimum size.
        if (direction.includes("l")) {
          const width = Math.max(minWidth, start.width - dx);
          windowEl.style.width = width + "px";
          windowEl.style.left = start.left + (start.width - width) + "px";
        }
        if (direction.includes("t")) {
          const height = Math.max(minHeight, start.height - dy);
          windowEl.style.height = height + "px";
          windowEl.style.top = start.top + (start.height - height) + "px";
        }
      };

      const onMouseUp = () => {
        document.body.style.userSelect = "auto";
        document.removeEventListener("mousemove", onResize);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onResize);
      document.addEventListener("mouseup", onMouseUp);
    };

  return { draggingRef: setDraggingRef, windowRef: setWindowRef, startResize };
};
