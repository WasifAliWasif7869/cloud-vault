"use client";

import { useWindowsStore } from "@/stores/use-windows-store";
import { useActivitiesOverlay } from "@/stores/use-activities-overlay";

export default function RunningWindowCard({ id }: { id: string }) {
  const window = useWindowsStore((state) => state.byId[id]);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const close = useActivitiesOverlay((state) => state.close);

  if (!window) return null;

  return (
    <button
      type="button"
      onClick={() => {
        activateWindow(id);
        close();
      }}
      className="bg-surface-3 shadow-window hover:bg-surface-4 flex w-44 flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors duration-(--duration-fast) ease-out-quad"
    >
      <span className="[&_svg]:size-8">{window.meta.icon}</span>
      <span className="line-clamp-1 text-xs font-medium">
        {window.meta.title}
      </span>
    </button>
  );
}
