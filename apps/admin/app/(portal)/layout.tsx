import type { ReactNode } from "react";
import AccessGate from "@/features/access-gate";
import AdminShell from "@/features/shell";

export const dynamic = "force-dynamic";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <AccessGate>
      <AdminShell>{children}</AdminShell>
    </AccessGate>
  );
}
