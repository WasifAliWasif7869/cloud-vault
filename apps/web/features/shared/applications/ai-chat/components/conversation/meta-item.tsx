import type { PropsWithChildren, ReactNode } from "react";

export default function MetaItem({
  icon,
  label,
  children,
}: PropsWithChildren<{ icon: ReactNode; label: string }>) {
  return (
    <div className="flex items-center gap-1 [&_svg]:size-3.5">
      <dt className="sr-only">{label}</dt>
      <span aria-hidden title={label}>
        {icon}
      </span>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}
