import { useLayoutEffect, useRef } from "react";

export const useResizableWindow = () => {
  const draggingRef = useRef<HTMLElement | null>(null);
  const windowRef = useRef<HTMLElement | null>(null);
  const beforeMaximizeOffsets = useRef({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  useLayoutEffect(() => {
    const el = draggingRef.current;
    const windowEl = windowRef.current;
    if (!windowEl) return;
    el?.addEventListener("mousedown", (event) => {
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
        const newLeft = e.pageX - mouseDownOffsets.x + windowOffsets.x;
        const newTop = e.pageY - mouseDownOffsets.y + windowOffsets.y;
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

  const maximizeWindow = () => {
    const windowParent = document.getElementById("main-window-container");
    const windowEl = windowRef.current;

    if (!windowEl || !windowParent) return;

    const isAlreadyFull =
      windowParent.offsetWidth === windowEl.offsetWidth &&
      windowParent.offsetHeight === windowEl.offsetHeight;

    if (isAlreadyFull) {
      const { x, y, width, height } = beforeMaximizeOffsets.current;
      windowEl.classList.add("-translate-x-1/2", "-translate-y-1/2");
      windowEl.style.left = x + "px";
      windowEl.style.top = y + "px";
      windowEl.style.width = width + "px";
      windowEl.style.height = height + "px";
      return;
    }

    beforeMaximizeOffsets.current = {
      x: windowEl.offsetLeft,
      y: windowEl.offsetTop,
      width: windowEl.offsetWidth,
      height: windowEl.offsetHeight,
    };

    windowEl.classList.remove("-translate-x-1/2", "-translate-y-1/2");
    windowEl.style.left = "0px";
    windowEl.style.top = "0px";
    windowEl.style.width = windowParent.offsetWidth + "px";
    windowEl.style.height = windowParent.offsetHeight + "px";
  };

  return {
    draggingRef: setDraggingRef,
    windowRef: setWindowRef,
    maximizeWindow,
  };
};
