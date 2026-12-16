import type { ReactNode } from "react";
import Logo from "@/components/icons/logo";

export default function GateLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-surface-1 p-6">
      <div className="flex items-center gap-2.5">
        <Logo className="size-8" aria-hidden />
        <span className="text-base font-semibold text-foreground-strong">
          CloudVault Admin
        </span>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
