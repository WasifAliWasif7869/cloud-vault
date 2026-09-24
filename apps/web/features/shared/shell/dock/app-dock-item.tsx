"use client";

import type { ShellApp } from "../lib/apps";
import { useAppLauncher } from "../hooks/use-app-launcher";
import DockItem from "./dock-item";

export default function AppDockItem({ app }: { app: ShellApp }) {
  const { running, focused, activate } = useAppLauncher(app);

  return (
    <DockItem
      label={app.label}
      icon={<app.Icon className="size-7 rounded-lg" />}
      running={running}
      focused={focused}
      onClick={activate}
    />
  );
}
