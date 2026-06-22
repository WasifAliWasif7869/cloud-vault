import { useHotkey } from "@tanstack/react-hotkeys";
import { useLayoutEffect, useRef } from "react";
export const useGetColumnCount = () => {
  const ref = useRef<HTMLElement>(null);
  const currentColumnCount = useRef(0);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver((entries) => {
      const container = entries[0];
      const documents = container.target.children;
      const firstTop = documents[0].getBoundingClientRect().top;
      const lastTop =
        documents[documents.length - 1].getBoundingClientRect().top;
      if (firstTop === lastTop) {
        currentColumnCount.current = documents.length;
      } else {
        for (let i = 1; i < documents.length; i++) {
          const rect = documents[i].getBoundingClientRect();
          if (rect.top > firstTop) {
            currentColumnCount.current = i;
            break;
          }
        }
      }
    });
    observer.observe(ref.current);

    return () => {
      ref.current = null;
      observer.disconnect();
    };
  }, []);

  useHotkey("ArrowUp", () => {});

  return { ref, getCount: () => currentColumnCount.current };
};
