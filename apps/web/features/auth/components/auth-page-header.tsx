import type { ReactNode } from "react";

interface AuthPageHeaderProps {
  title: string;
  children: ReactNode;
}

export default function AuthPageHeader({
  title,
  children,
}: AuthPageHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl tracking-tight sm:text-3xl">{title}</h1>
      <p className="text-sm text-pretty text-muted-foreground">{children}</p>
    </div>
  );
}
