import { useDocumentSelection } from "@/stores/use-document-selection";
import { PointerEvent, useRef, useState } from "react";
import { useSelectionLocation } from "./use-selection-location";

export interface MarqueeRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

const DRAG_THRESHOLD = 4;

const toContentPoint = (
  container: HTMLElement,
  clientX: number,
  clientY: number,
): Point => {
  const bounds = container.getBoundingClientRect();
  return {
    x: clientX - bounds.left + container.scrollLeft,
    y: clientY - bounds.top + container.scrollTop,
  };
};

export function useMarqueeSelection() {
  const location = useSelectionLocation();
  const [rect, setRect] = useState<MarqueeRect | null>(null);
  const drag = useRef<{
    origin: Point;
    base: string[];
    isDragging: boolean;
  } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const container = e.currentTarget;
    const target = e.target as HTMLElement;
    const bounds = container.getBoundingClientRect();
    const isOnScrollbar =
      e.clientX - bounds.left > container.clientWidth ||
      e.clientY - bounds.top > container.clientHeight;
    if (
      e.button !== 0 ||
      isOnScrollbar ||
      !container.contains(target) ||
      target.closest("[data-document]")
    ) {
      return;
    }
    const isAdditive = e.ctrlKey || e.metaKey || e.shiftKey;
    const { byLocation, clear } = useDocumentSelection.getState();
    if (!isAdditive) clear(location);
    drag.current = {
      origin: toContentPoint(container, e.clientX, e.clientY),
      base: isAdditive ? Array.from(byLocation[location]?.ids ?? []) : [],
      isDragging: false,
    };
    container.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current) return;
    const container = e.currentTarget;
    const point = toContentPoint(container, e.clientX, e.clientY);
    const next: MarqueeRect = {
      left: Math.min(point.x, current.origin.x),
      top: Math.min(point.y, current.origin.y),
      width: Math.abs(point.x - current.origin.x),
      height: Math.abs(point.y - current.origin.y),
    };
    if (
      !current.isDragging &&
      next.width < DRAG_THRESHOLD &&
      next.height < DRAG_THRESHOLD
    ) {
      return;
    }
    if (!current.isDragging) {
      current.isDragging = true;
      document.body.style.userSelect = "none";
    }
    setRect(next);

    const hits: string[] = [];
    container
      .querySelectorAll<HTMLElement>("[data-document]")
      .forEach((element) => {
        const bounds = element.getBoundingClientRect();
        const topLeft = toContentPoint(container, bounds.left, bounds.top);
        const intersects =
          topLeft.x < next.left + next.width &&
          topLeft.x + bounds.width > next.left &&
          topLeft.y < next.top + next.height &&
          topLeft.y + bounds.height > next.top;
        if (intersects && element.dataset.document) {
          hits.push(element.dataset.document);
        }
      });
    useDocumentSelection
      .getState()
      .selectMany(location, Array.from(new Set([...hits, ...current.base])));
  };

  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    if (!drag.current) return;
    if (drag.current.isDragging) document.body.style.userSelect = "";
    drag.current = null;
    setRect(null);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return {
    rect,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
