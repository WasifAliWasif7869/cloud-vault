import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import DesktopFrame from "./desktop-frame";

interface AppWindowProps {
  className?: string;
  children: ReactNode;
}

export default function AppWindow({ className, children }: AppWindowProps) {
  return (
    <DesktopFrame className={cn("flex w-full flex-col", className)}>
      {children}
    </DesktopFrame>
  );
}
