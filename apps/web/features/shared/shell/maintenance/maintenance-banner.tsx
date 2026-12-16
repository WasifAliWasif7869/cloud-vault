"use client";

import { Wrench } from "lucide-react";
import { ADMIN_APP_URL } from "@/lib/constants";
import { useMaintenance } from "../hooks/use-maintenance";

export default function MaintenanceBanner() {
  const { isAdminBypass } = useMaintenance();

  if (!isAdminBypass) return null;

  return (
    <div
      role="status"
      className="relative z-30 flex shrink-0 items-center gap-2.5 border-b border-warning/30 bg-warning-muted px-4 py-1 text-sm text-warning-text"
    >
      <Wrench className="size-4 shrink-0" />
      <p className="min-w-0 flex-1 text-pretty">
        Maintenance mode is on. Only admins can use CloudVault right now.
      </p>
      <a
        href={ADMIN_APP_URL}
        className="shrink-0 font-medium underline-offset-4 hover:underline"
      >
        Admin portal
      </a>
    </div>
  );
}
