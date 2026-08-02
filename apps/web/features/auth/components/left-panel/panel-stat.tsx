import type { ReactNode } from "react";

interface PanelStatProps {
  label: string;
  children: ReactNode;
}

export default function PanelStat({ label, children }: PanelStatProps) {
  return (
    <div className="flex flex-col-reverse gap-1">
      <dt className="text-xs tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-2xl tracking-tight text-foreground-strong">
        {children}
      </dd>
    </div>
  );
}
