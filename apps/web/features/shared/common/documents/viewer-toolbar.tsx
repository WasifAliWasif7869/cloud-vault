import { PropsWithChildren } from "react";

export default function ViewerToolbar({
  label,
  children,
}: PropsWithChildren<{ label: string }>) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className="flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-surface-3 px-2"
    >
      {children}
    </div>
  );
}
