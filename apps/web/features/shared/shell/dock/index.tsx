"use client";

import { useShellLayout } from "@/stores/use-shell-layout";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useWindowRegistry } from "../hooks/use-window-registry";
import { orderByPreference } from "../lib/shell-layout";
import DockSlot from "./dock-slot";
import RunningDockItem from "./running-dock-item";
import ShowAppsButton from "./show-apps-button";

export default function Dock() {
  const mounted = useWindowsStore((state) => state.mounted);
  const byId = useWindowsStore((state) => state.byId);
  const dockOrder = useShellLayout((state) => state.dockOrder);
  const registry = useWindowRegistry();

  const runningAppIds = orderByPreference(
    [...new Set(mounted.map((id) => byId[id]?.meta.appId ?? id))].filter(
      (appId) => registry[appId],
    ),
    dockOrder,
  );

  return (
    <div
      data-tour="dock"
      className="shell-blur shadow-dock relative z-20 flex w-18 shrink-0 flex-col items-center border-r py-3"
    >
      <ShowAppsButton />
      <div className="bg-dock-border my-2 h-px w-8 shrink-0" aria-hidden />
      <div className="no-scrollbar flex min-h-0 w-full grow flex-col items-center gap-1 overflow-x-hidden overflow-y-auto">
        {runningAppIds.map((appId) => (
          <DockSlot key={appId} appId={appId} visibleIds={runningAppIds}>
            <RunningDockItem appId={appId} />
          </DockSlot>
        ))}
      </div>
    </div>
  );
}
