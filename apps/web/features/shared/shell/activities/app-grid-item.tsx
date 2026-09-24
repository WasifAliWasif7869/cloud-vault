"use client";

import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import type { ShellApp } from "../lib/apps";
import { useAppLauncher } from "../hooks/use-app-launcher";
import DockItem from "../dock/dock-item";

export default function AppGridItem({ app }: { app: ShellApp }) {
  const { running, focused, open } = useAppLauncher(app);
  const close = useActivitiesOverlay((state) => state.close);

  return (
    <div className="[&_span]:mt-1.5">
      <DockItem
        label={app.label}
        icon={<app.Icon className="size-7 rounded-lg" />}
        running={running}
        focused={focused}
        onClick={() => {
          open();
          close();
        }}
      />
    </div>
  );
}
