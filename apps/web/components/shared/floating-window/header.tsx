import { cn } from "@/lib/utils";
import { Minus, Square, X } from "lucide-react";
import { HTMLAttributes, PropsWithChildren } from "react";
import { useFloatingWindowContext } from "./context";
import Hint from "@/components/shared/hint";

export const FloatingWindowHeader = ({
  children,
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  const { draggingRef, toggleMaximize, toggleMinimize, closeWindow, focused } =
    useFloatingWindowContext();

  return (
    <div
      data-focused={focused || undefined}
      className={cn(
        "headerbar relative flex h-11.5 shrink-0 items-center px-2",
        className,
      )}
      onDoubleClick={toggleMaximize}
      {...props}
    >
      <div
        className="flex grow items-center gap-2 overflow-hidden pr-24 hover:cursor-move *:text-sm"
        ref={draggingRef}
      >
        {children}
      </div>
      <div
        className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <Hint label="Minimize" side="bottom">
          <button
            type="button"
            aria-label="Minimize"
            onClick={toggleMinimize}
            className="bg-chrome-control hover:bg-chrome-control-hover flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:text-foreground"
          >
            <Minus className="size-3.5" />
          </button>
        </Hint>
        <Hint label="Maximize" side="bottom">
          <button
            type="button"
            aria-label="Maximize"
            onClick={toggleMaximize}
            className="bg-chrome-control hover:bg-chrome-control-hover flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:text-foreground"
          >
            <Square className="size-3" />
          </button>
        </Hint>
        <Hint label="Close" side="bottom">
          <button
            type="button"
            aria-label="Close"
            onClick={closeWindow}
            className="bg-chrome-control hover:bg-destructive flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:text-destructive-foreground"
          >
            <X className="size-3.5" />
          </button>
        </Hint>
      </div>
    </div>
  );
};
