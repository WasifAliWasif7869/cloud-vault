import type { ReactNode } from "react";
import Wallpaper from "@/components/shared/wallpaper";
import { cn } from "@/lib/utils";

interface DesktopFrameProps {
  className?: string;
  children: ReactNode;
}

export default function DesktopFrame({
  className,
  children,
}: DesktopFrameProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "shadow-window relative isolate overflow-hidden rounded-2xl border",
        className,
      )}
    >
      <Wallpaper className="-z-10" />
      {children}
    </div>
  );
}
