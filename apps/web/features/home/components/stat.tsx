import type { ReactNode } from "react";

interface StatProps {
  label: string;
  children: ReactNode;
}

export default function Stat({ label, children }: StatProps) {
  return (
    <div className="flex flex-col-reverse gap-1.5">
      <dt className="text-xs/relaxed text-pretty text-muted-foreground">
        {label}
      </dt>
      <dd className="text-2xl tracking-tight text-foreground-strong">
        {children}
      </dd>
    </div>
  );
}
