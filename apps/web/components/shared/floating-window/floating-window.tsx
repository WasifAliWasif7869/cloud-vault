import {
  useWindowGeometry,
  type ResizeDirection,
} from "@/hooks/use-window-geometry";
import { WINDOW_VARIANTS } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { PropsWithChildren, type CSSProperties } from "react";
import type { WindowRect } from "@/stores/use-windows-store";
import { FloatingWindowContext } from "./context";

// Edges are thin strips; corners are small squares stacked above the edges so
// the diagonal cursor/behavior wins where they overlap.
const RESIZE_HANDLES: { dir: ResizeDirection; className: string }[] = [
  { dir: "t", className: "top-0 inset-x-0 h-1.5 cursor-ns-resize" },
  { dir: "b", className: "bottom-0 inset-x-0 h-1.5 cursor-ns-resize" },
  { dir: "r", className: "inset-y-0 right-0 w-1.5 cursor-ew-resize" },
  { dir: "l", className: "inset-y-0 left-0 w-1.5 cursor-ew-resize" },
  { dir: "tl", className: "top-0 left-0 size-3 cursor-nwse-resize" },
  { dir: "tr", className: "top-0 right-0 size-3 cursor-nesw-resize" },
  { dir: "br", className: "bottom-0 right-0 size-3 cursor-nwse-resize" },
  { dir: "bl", className: "bottom-0 left-0 size-3 cursor-nesw-resize" },
];

type FloatingWindowProps = PropsWithChildren<{
  id: string;
  className?: string;
  rect: WindowRect;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  minimized?: boolean;
  maximized?: boolean;
  focused: boolean;
  accent?: string;
  closeWindow: () => void;
  toggleMinimize: () => void;
  toggleMaximize: () => void;
  data: unknown;
  updateData: (data: unknown) => void;
}>;

export default function FloatingWindow({
  id,
  children,
  closeWindow,
  toggleMinimize,
  toggleMaximize,
  data,
  updateData,
  rect,
  minWidth,
  minHeight,
  zIndex,
  minimized,
  maximized,
  focused,
  accent,
  className,
}: FloatingWindowProps) {
  const { draggingRef, windowRef, startResize } = useWindowGeometry({
    id,
    rect,
    minWidth,
    minHeight,
    focused,
  });

  return (
    <FloatingWindowContext.Provider
      value={{
        draggingRef,
        windowRef,
        toggleMaximize,
        toggleMinimize,
        closeWindow,
        data,
        updateData,
        focused,
      }}
    >
      <motion.div
        data-window-id={id}
        tabIndex={-1}
        data-maximized={maximized || undefined}
        data-focused={focused || undefined}
        variants={WINDOW_VARIANTS}
        initial="initial"
        animate={minimized ? "minimized" : "animate"}
        exit="exit"
        style={
          {
            top: rect.y,
            left: rect.x,
            width: rect.width,
            height: rect.height,
            minWidth,
            minHeight,
            zIndex,
            "--window-accent": accent,
          } as CSSProperties
        }
        className={cn(
          "shadow-window-backdrop data-focused:shadow-window absolute flex outline-none flex-col overflow-hidden rounded-window border border-window-border bg-window contain-[layout_paint] data-maximized:top-0! data-maximized:left-0! data-maximized:h-full! data-maximized:w-full! data-maximized:rounded-none!",
          className,
        )}
        ref={windowRef}
      >
        {children}
        {!maximized &&
          RESIZE_HANDLES.map(({ dir, className }) => (
            <div
              key={dir}
              onMouseDown={startResize(dir)}
              className={cn("absolute z-50", className)}
            />
          ))}
      </motion.div>
    </FloatingWindowContext.Provider>
  );
}
