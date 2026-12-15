import { type RefObject, useEffect, useState } from "react";
import { type DesktopGridSize, desktopGridSize } from "../lib/shell-layout";

export const useDesktopGridSize = (ref: RefObject<HTMLElement | null>) => {
  const [size, setSize] = useState<DesktopGridSize | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const [box] = entry.borderBoxSize;
      const next = desktopGridSize(box.inlineSize, box.blockSize);
      setSize((current) =>
        current?.columns === next.columns && current.rows === next.rows
          ? current
          : next,
      );
    });
    observer.observe(element, { box: "border-box" });
    return () => observer.disconnect();
  }, [ref]);

  return size;
};
