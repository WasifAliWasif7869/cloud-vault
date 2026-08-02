import type { ReactNode } from "react";
import NextImage from "next/image";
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
        "relative isolate overflow-hidden rounded-2xl shadow-2xl shadow-black/60 ring-1 ring-white/10",
        className,
      )}
    >
      <NextImage
        src="/win11.webp"
        alt=""
        fill
        unoptimized
        sizes="(max-width: 1024px) 100vw, 1024px"
        className="-z-10 object-cover"
      />
      {children}
    </div>
  );
}
