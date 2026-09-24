import type { ReactNode } from "react";
import DashboardShell from "@/features/shared/shell/dashboard-shell";

/* Every dashboard route is user-specific and sits behind a client shell that
   reads URL query state via nuqs, so there is nothing to gain from prerendering
   one — and attempting it fails the build on the useSearchParams CSR bailout.
   This must live in a server component, hence the shell/layout split. */
export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
