import type { ReactNode } from "react";

interface AuthPageFooterProps {
  prompt: string;
  children: ReactNode;
}

export default function AuthPageFooter({
  prompt,
  children,
}: AuthPageFooterProps) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-muted-foreground">
      {prompt}
      {children}
    </p>
  );
}
