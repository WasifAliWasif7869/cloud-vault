import { PropsWithChildren } from "react";

export default function ImageTools({ children }: PropsWithChildren) {
  return (
    <div
      role="toolbar"
      aria-label="Image actions"
      className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-surface-3/90 p-1 shadow-lg ring-1 ring-foreground/10 backdrop-blur-md"
    >
      {children}
    </div>
  );
}
