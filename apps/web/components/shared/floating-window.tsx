import { useResizableWindow } from "@/hooks/use-resizable-window";
import { cn } from "@/lib/utils";
import {
  createContext,
  HTMLAttributes,
  PropsWithChildren,
  useContext,
} from "react";
import { Button } from "../ui/button";
import { Minus, Square, X } from "lucide-react";

interface FloatingWindowsContextProps {
  draggingRef: (node: HTMLElement | null) => void;
  windowRef: (node: HTMLElement | null) => void;
  maximizeWindow: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}
const FloatingWindowContext = createContext<FloatingWindowsContextProps>({
  draggingRef: () => {},
  windowRef: () => {},
  maximizeWindow: () => {},
});

const useFloatingWindowContext = () => useContext(FloatingWindowContext);

export default function FloatingWindow({
  children,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  const { draggingRef, windowRef, maximizeWindow } = useResizableWindow();
  return (
    <FloatingWindowContext.Provider
      value={{ draggingRef, windowRef, maximizeWindow }}
    >
      <div
        className="absolute transition top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 bg-background border-2 rounded-lg"
        {...props}
        ref={windowRef}
      >
        {children}
      </div>
    </FloatingWindowContext.Provider>
  );
}

export const FloatingWindowHeader = ({
  children,
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  const { draggingRef, maximizeWindow } = useFloatingWindowContext();

  return (
    <div
      className={cn(
        "flex gap-10 bg-muted-background rounded-t-lg flex-nowrap pl-2 items-center",
        className,
      )}
      {...props}
    >
      <div
        className="grow overflow-hidden hover:cursor-grab text-nowrap [&>svg]:size-4 *:text-sm font-semibold flex gap-2 items-center"
        ref={draggingRef}
      >
        {children}
      </div>
      <div className="flex">
        <Button variant="ghost" size="lg" className="rounded-none">
          <Minus />
        </Button>
        <Button
          variant="ghost"
          size="lg"
          className="rounded-none"
          onClick={maximizeWindow}
        >
          <Square />
        </Button>
        <Button
          variant="destructive"
          size="lg"
          className="rounded-l-none rounded-b-none"
        >
          <X />
        </Button>
      </div>
    </div>
  );
};

export const FloatingWindowContent = ({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) => {
  return (
    <div className={cn("flex flex-col gap-1 p-1", className)} {...props} />
  );
};
