"use client";

import { useWindowsStore } from "@/stores/use-windows-store";
import { WINDOW_REGISTRY } from "../lib/window-registry";
import DockItem from "./dock-item";

export default function RunningDockItem({ id }: { id: string }) {
  const window = useWindowsStore((state) => state.byId[id]);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const focused = useWindowsStore((state) => state.focusedId === id);

  const kind = WINDOW_REGISTRY[id];

  if (!window || !kind) return null;

  return (
    <DockItem
      label={window.meta.title}
      icon={<kind.Icon />}
      running
      focused={focused}
      onClick={() => activateWindow(id)}
    />
  );
}
