"use client";

import { useWindowsStore } from "@/stores/use-windows-store";
import { SHELL_APPS, SHELL_APP_IDS } from "../lib/apps";
import AppDockItem from "./app-dock-item";
import RunningDockItem from "./running-dock-item";

export default function Dock() {
  const mounted = useWindowsStore((state) => state.mounted);
  const byId = useWindowsStore((state) => state.byId);

  const runningIds = mounted.filter((id) => {
    const appId = byId[id]?.meta.appId ?? id;
    return !SHELL_APP_IDS.has(appId);
  });

  return (
    <div
      data-tour="dock"
      className="shell-blur shadow-dock relative z-20 flex w-18 shrink-0 flex-col items-center gap-1 border-r py-3">
      {SHELL_APPS.map((app) => (
        <AppDockItem key={app.id} app={app} />
      ))}
      {runningIds.length > 0 && (
        <div className="bg-dock-border my-1 h-px w-8" aria-hidden />
      )}
      {runningIds.map((id) => (
        <RunningDockItem key={id} id={id} />
      ))}
    </div>
  );
}
