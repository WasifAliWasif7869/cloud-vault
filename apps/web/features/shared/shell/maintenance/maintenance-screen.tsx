"use client";

import Logo from "@/components/icons/logo";
import EmptyState from "@/components/shared/empty-state";
import Wallpaper from "@/components/shared/wallpaper";
import { Wrench } from "lucide-react";
import { useMaintenance } from "../hooks/use-maintenance";
import RetryMaintenanceButton from "./retry-maintenance-button";

export default function MaintenanceScreen() {
  const { isLockedOut, message } = useMaintenance();

  if (!isLockedOut) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="maintenance-title"
      className="fixed inset-0 z-100 flex flex-col items-center justify-center gap-10 overflow-hidden bg-surface-0 px-6"
    >
      <Wallpaper />
      <div
        aria-hidden
        className="absolute inset-0 bg-radial-[ellipse_at_50%_45%] from-transparent from-30% to-surface-0/80"
      />
      <div className="relative flex flex-col items-center gap-4">
        <Logo className="size-16 drop-shadow-2xl" />
        <span className="text-lg font-medium tracking-wide text-foreground-strong">
          CloudVault
        </span>
      </div>
      <EmptyState
        icon={<Wrench />}
        tone="warning"
        title="We'll be right back"
        description={message}
        className="relative max-w-md rounded-xl border bg-surface-2/90 p-8 shadow-window"
      >
        <span id="maintenance-title" className="sr-only">
          CloudVault is under maintenance
        </span>
        <RetryMaintenanceButton />
      </EmptyState>
    </div>
  );
}
