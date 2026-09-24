"use client";

import { useWindowsStore } from "@/stores/use-windows-store";
import DockItem from "./dock-item";

export default function RunningDockItem({ id }: { id: string }) {
  const window = useWindowsStore((state) => state.byId[id]);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const focused = useWindowsStore((state) => state.focusedId === id);

  if (!window) return null;

  return (
    <DockItem
      label={window.meta.title}
      icon={window.meta.icon}
      running
      focused={focused}
      onClick={() => activateWindow(id)}
    />
  );
}
