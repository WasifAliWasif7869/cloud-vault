import type { ReactNode } from "react";

export default function OrDivider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="h-px grow bg-border" />
      <span className="shrink-0 text-xs tracking-wider text-muted-foreground uppercase">
        {children}
      </span>
      <span aria-hidden="true" className="h-px grow bg-border" />
    </div>
  );
}
