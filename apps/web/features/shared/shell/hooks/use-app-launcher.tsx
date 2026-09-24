import { useWindowsStore } from "@/stores/use-windows-store";
import type { ShellApp } from "../lib/apps";

export const useAppLauncher = ({
  id,
  label,
  Icon,
  color,
  render,
  rect,
}: ShellApp) => {
  const openWindow = useWindowsStore((state) => state.openWindow);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const running = useWindowsStore((state) => Boolean(state.byId[id]));
  const focused = useWindowsStore((state) => state.focusedId === id);

  const open = () =>
    openWindow({
      id,
      meta: { icon: <Icon className="size-5" />, title: label, color },
      render,
      rect,
    });

  const activate = () => (running ? activateWindow(id) : open());

  return { running, focused, open, activate };
};
