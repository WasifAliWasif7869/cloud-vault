"use client";

import { useWindowsStore } from "@/stores/use-windows-store";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { useWindowRegistry } from "../hooks/use-window-registry";

export default function RunningWindowCard({ id }: { id: string }) {
  const window = useWindowsStore((state) => state.byId[id]);
  const focusWindow = useWindowsStore((state) => state.focusWindow);
  const toggleMinimize = useWindowsStore((state) => state.toggleMinimize);
  const close = useActivitiesOverlay((state) => state.close);
  const registry = useWindowRegistry();

  if (!window) return null;
  const kind = registry[window.meta.appId ?? window.id];
  if (!kind) return null;

  return (
    <button
      type="button"
      onClick={() => {
        if (window.minimized) toggleMinimize(id);
        else focusWindow(id);
        close();
      }}
      className="bg-surface-3 shadow-window hover:bg-surface-4 flex w-44 flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors duration-(--duration-fast) ease-out-quad"
    >
      <span className="[&_svg]:size-8">
        <kind.Icon />
      </span>
      <span
        className="line-clamp-1 text-xs font-medium"
        title={window.meta.title}
      >
        {window.meta.title}
      </span>
    </button>
  );
}
