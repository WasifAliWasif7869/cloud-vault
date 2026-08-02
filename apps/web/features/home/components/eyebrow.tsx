import type { ReactNode } from "react";

export default function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="text-xs tracking-[0.18em] text-primary uppercase">
      {children}
    </span>
  );
}
