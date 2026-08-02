import type { ReactNode } from "react";

interface FooterNavGroupProps {
  title: string;
  children: ReactNode;
}

export default function FooterNavGroup({
  title,
  children,
}: FooterNavGroupProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs tracking-wider text-muted-foreground uppercase">
        {title}
      </h3>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </div>
  );
}
