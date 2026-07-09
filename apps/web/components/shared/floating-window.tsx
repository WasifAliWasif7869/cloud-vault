import {
  useResizableWindow,
  type ResizeDirection,
} from "@/hooks/use-resizable-window";
import { cn } from "@/lib/utils";
import {
  createContext,
  HTMLAttributes,
  PropsWithChildren,
  useContext,
} from "react";
import { Button } from "../ui/button";
import { Minus, Square, X } from "lucide-react";
import { useWindowsStore } from "@/stores/use-windows-store";
import {
  FLOATING_WINDOW_MIN_HEIGHT,
  FLOATING_WINDOW_MIN_WIDTH,
  resolveWindowColor,
  type WindowColor,
} from "@/lib/floating-window-constants";
import type { CSSProperties } from "react";

interface WindowsMethods {
  closeWindow: () => void;
  toggleMinimize: () => void;
  toggleMaximize: () => void;
  data: unknown;
  updateData: (data: unknown) => void;
}

interface FloatingWindowsContextProps extends WindowsMethods {
  draggingRef: (node: HTMLElement | null) => void;
  windowRef: (node: HTMLElement | null) => void;
}

const FloatingWindowContext = createContext<FloatingWindowsContextProps>({
  draggingRef: () => {},
  windowRef: () => {},
  toggleMaximize: () => {},
  toggleMinimize: () => {},
  closeWindow: () => {},
  data: undefined,
  updateData: () => {},
});

export const useFloatingWindowContext = () => useContext(FloatingWindowContext);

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

type FloatingWindowProps = PropsWithChildren<
  Omit<HTMLAttributes<HTMLDivElement>, "color"> &
    WindowsMethods & {
      minimized?: boolean;
      maximized?: boolean;
      color?: WindowColor;
    }
>;

export default function FloatingWindow({
  children,
  closeWindow,
  toggleMinimize,
  toggleMaximize,
  data,
  updateData,
  minimized,
  maximized,
  color,
  style,
  ...props
}: FloatingWindowProps) {
  const { draggingRef, windowRef, startResize } = useResizableWindow({
    minWidth: FLOATING_WINDOW_MIN_WIDTH,
    minHeight: FLOATING_WINDOW_MIN_HEIGHT,
  });
  const pair = color ? resolveWindowColor(color) : undefined;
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
      }}
    >
      <div
        data-minimized={minimized || undefined}
        data-maximized={maximized || undefined}
        style={
          {
            minWidth: FLOATING_WINDOW_MIN_WIDTH,
            minHeight: FLOATING_WINDOW_MIN_HEIGHT,
            width: FLOATING_WINDOW_MIN_WIDTH,
            height: FLOATING_WINDOW_MIN_HEIGHT,
            "--window-header": pair?.header,
            "--window-bg": pair?.background,
            ...style,
          } as CSSProperties
        }
        className="absolute flex flex-col transition top-1/2 left-1/2 z-10 border border-white/10 [background:var(--window-bg)] shadow-2xl rounded-lg overflow-hidden data-minimized:hidden data-maximized:top-0! data-maximized:left-0! data-maximized:h-full! data-maximized:w-full! data-maximized:rounded-none!"
        {...props}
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
      </div>
    </FloatingWindowContext.Provider>
  );
}

export const FloatingWindowHeader = ({
  children,
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  const { draggingRef, toggleMaximize, toggleMinimize, closeWindow } =
    useFloatingWindowContext();

  return (
    <div
      className={cn(
        "flex [background:var(--window-header)] border-b border-white/10 rounded-t-lg flex-nowrap pl-2 items-center z-50 shrink-0",
        className,
      )}
      {...props}
    >
      <div
        className="grow overflow-hidden hover:cursor-move text-nowrap *:text-sm font-semibold flex gap-2 items-center pr-10"
        ref={draggingRef}
      >
        {children}
      </div>
      <div className="flex">
        <Button
          variant="ghost"
          size="lg"
          className="rounded-none"
          onClick={toggleMinimize}
        >
          <Minus />
        </Button>
        <Button
          variant="ghost"
          size="lg"
          className="rounded-none"
          onClick={toggleMaximize}
        >
          <Square />
        </Button>
        <Button
          variant="hover-destructive"
          size="lg"
          className="rounded-l-none rounded-b-none"
          onClick={closeWindow}
        >
          <X />
        </Button>
      </div>
    </div>
  );
};

const FloatingWindowContent = ({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col bg-transparent grow",
        className,
      )}
      {...props}
    />
  );
};

export const FloatingWindowsHost = () => {
  const windows = useWindowsStore((state) => state.windows);
  const close = useWindowsStore((state) => state.closeWindow);
  const update = useWindowsStore((state) => state.updateData);
  const minimize = useWindowsStore((state) => state.toggleMinimize);
  const maximize = useWindowsStore((state) => state.toggleMaximize);

  return windows.map((w) => (
    <FloatingWindow
      key={w.id}
      minimized={w.minimized}
      maximized={w.maximized}
      color={w.meta.color}
      data={w.data}
      closeWindow={() => close(w.id)}
      updateData={(data) => update(w.id, data)}
      toggleMinimize={() => minimize(w.id)}
      toggleMaximize={() => maximize(w.id)}
    >
      <FloatingWindowHeader>
        {w.meta.icon}
        <span>{w.meta.title}</span>
      </FloatingWindowHeader>
      <FloatingWindowContent>{w.render}</FloatingWindowContent>
    </FloatingWindow>
  ));
};
