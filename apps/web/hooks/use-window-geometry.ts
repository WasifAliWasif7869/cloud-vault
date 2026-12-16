import { useWindowsStore, type WindowRect } from "@/stores/use-windows-store";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
} from "react";

export type ResizeDirection = "t" | "b" | "l" | "r" | "tr" | "tl" | "br" | "bl";

interface UseWindowGeometryOptions {
  id: string;
  rect: WindowRect;
  minWidth: number;
  minHeight: number;
  focused: boolean;
}

const VISIBLE_HEADER_WIDTH = 160;
const HEADER_HEIGHT = 46;
const FOCUS_TARGET = "[data-media-player]";
const DRAG_IGNORE_SELECTOR = "button, a, input, select, textarea, [role=button]";

// Drag/resize write straight to the DOM every frame (no React state), then
// commit the final rect back to the store on release. React only re-renders
// on gesture start/end, not per pointer move — a per-frame setState here
// would re-render every mounted window, including any live <video>.
export const useWindowGeometry = ({
  id,
  rect,
  minWidth,
  minHeight,
  focused,
}: UseWindowGeometryOptions) => {
  const windowRef = useRef<HTMLElement | null>(null);
  const focusWindow = useWindowsStore((state) => state.focusWindow);
  const setRect = useWindowsStore((state) => state.setRect);

  useLayoutEffect(() => {
    const windowEl = windowRef.current;
    if (!windowEl) return;

    const onWindowMouseDown = () => focusWindow(id);
    const onWindowFocusIn = () => {
      if (useWindowsStore.getState().focusedId !== id) focusWindow(id);
    };
    windowEl.addEventListener("mousedown", onWindowMouseDown);
    windowEl.addEventListener("focusin", onWindowFocusIn);
    return () => {
      windowEl.removeEventListener("mousedown", onWindowMouseDown);
      windowEl.removeEventListener("focusin", onWindowFocusIn);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const windowEl = windowRef.current;
    if (!focused || !windowEl || windowEl.contains(document.activeElement)) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      const target =
        windowEl.querySelector<HTMLElement>(FOCUS_TARGET) ?? windowEl;
      target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focused]);

  const setDraggingRef = useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;

      const onDragStart = (event: MouseEvent) => {
        const windowEl = windowRef.current;
        if (!windowEl || windowEl.dataset.maximized) return;
        if (
          event.target instanceof Element &&
          event.target.closest(DRAG_IGNORE_SELECTOR)
        ) {
          return;
        }

        document.body.style.userSelect = "none";
        const windowOffsets = { x: windowEl.offsetLeft, y: windowEl.offsetTop };
        const mouseDownOffsets = { x: event.pageX, y: event.pageY };

        const workarea = windowEl.offsetParent;
        const workareaWidth = workarea?.clientWidth ?? window.innerWidth;
        const workareaHeight = workarea?.clientHeight ?? window.innerHeight;
        const windowWidth = windowEl.offsetWidth;
        const windowHeight = windowEl.offsetHeight;
        const offset = { x: 0, y: 0 };
        let frame = 0;

        const onDrag = (e: MouseEvent) => {
          const left = e.pageX - mouseDownOffsets.x + windowOffsets.x;
          const top = e.pageY - mouseDownOffsets.y + windowOffsets.y;
          const newLeft = Math.min(
            Math.max(left, VISIBLE_HEADER_WIDTH - windowWidth),
            workareaWidth - VISIBLE_HEADER_WIDTH,
          );
          const newTop = Math.min(
            Math.max(top, 0),
            workareaHeight - HEADER_HEIGHT,
          );
          offset.x = newLeft - windowOffsets.x;
          offset.y = newTop - windowOffsets.y;
          if (frame) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            windowEl.style.translate = `${offset.x}px ${offset.y}px`;
          });
        };

        const onMouseUp = () => {
          cancelAnimationFrame(frame);
          document.body.style.userSelect = "auto";
          document.removeEventListener("mousemove", onDrag);
          document.removeEventListener("mouseup", onMouseUp);
          const x = windowOffsets.x + offset.x;
          const y = windowOffsets.y + offset.y;
          windowEl.style.translate = "";
          windowEl.style.left = x + "px";
          windowEl.style.top = y + "px";
          setRect(id, { x, y, width: windowWidth, height: windowHeight });
        };

        document.addEventListener("mousemove", onDrag);
        document.addEventListener("mouseup", onMouseUp);
      };

      node.addEventListener("mousedown", onDragStart);
      return () => node.removeEventListener("mousedown", onDragStart);
    },
    [id, setRect],
  );
  const setWindowRef = (node: HTMLElement | null) => {
    windowRef.current = node;
  };

  const startResize =
    (direction: ResizeDirection) => (event: ReactMouseEvent) => {
      const windowEl = windowRef.current;
      if (!windowEl || windowEl.dataset.maximized) return;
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

        if (direction.includes("r")) {
          windowEl.style.width = Math.max(minWidth, start.width + dx) + "px";
        }
        if (direction.includes("b")) {
          windowEl.style.height = Math.max(minHeight, start.height + dy) + "px";
        }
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
        setRect(id, {
          x: windowEl.offsetLeft,
          y: windowEl.offsetTop,
          width: windowEl.offsetWidth,
          height: windowEl.offsetHeight,
        });
      };

      document.addEventListener("mousemove", onResize);
      document.addEventListener("mouseup", onMouseUp);
    };

  return {
    draggingRef: setDraggingRef,
    windowRef: setWindowRef,
    startResize,
    initialRect: rect,
  };
};
