import type { ReactNode } from "react";

interface WindowFileTileProps {
  name: string;
  meta: string;
  selected?: boolean;
  children: ReactNode;
}

export default function WindowFileTile({
  name,
  meta,
  selected,
  children,
}: WindowFileTileProps) {
  return (
    <div
      data-active={selected || undefined}
      className="flex flex-col items-center gap-0.5 rounded-md p-1.5 data-active:bg-primary/30"
    >
      {children}
      <span className="max-w-full truncate text-[10px] text-foreground-strong">
        {name}
      </span>
      <span className="text-[9px] text-muted-foreground">{meta}</span>
    </div>
  );
}
