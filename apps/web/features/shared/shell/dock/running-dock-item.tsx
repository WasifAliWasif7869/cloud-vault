"use client";

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@cloudvault/ui/components/context-menu";
import { useWindowsStore } from "@/stores/use-windows-store";
import { useWindowRegistry } from "../hooks/use-window-registry";
import { SHELL_APP_IDS } from "../lib/apps";
import CloseAppWindowsItem from "./close-app-windows-item";
import DockItem from "./dock-item";
import DockWindowItem from "./dock-window-item";

export default function RunningDockItem({ appId }: { appId: string }) {
  const mounted = useWindowsStore((state) => state.mounted);
  const byId = useWindowsStore((state) => state.byId);
  const focusedId = useWindowsStore((state) => state.focusedId);
  const activateWindow = useWindowsStore((state) => state.activateWindow);
  const focusWindow = useWindowsStore((state) => state.focusWindow);
  const toggleMinimize = useWindowsStore((state) => state.toggleMinimize);

  const registry = useWindowRegistry();

  const kind = registry[appId];
  const windowIds = mounted.filter(
    (id) => (byId[id]?.meta.appId ?? id) === appId,
  );
  const [firstId] = windowIds;
  if (!kind || !firstId) return null;

  const isMultiple = windowIds.length > 1;
  const focusedIndex = focusedId ? windowIds.indexOf(focusedId) : -1;
  const label = isMultiple
    ? `${kind.label} · ${windowIds.length} windows`
    : (byId[firstId]?.meta.title ?? kind.label);

  const raise = (id: string) => {
    if (byId[id]?.minimized) toggleMinimize(id);
    else focusWindow(id);
  };

  const activate = () => {
    if (!isMultiple) return activateWindow(firstId);
    if (focusedIndex !== -1) {
      return raise(windowIds[(focusedIndex + 1) % windowIds.length]);
    }
    const { order } = useWindowsStore.getState();
    const visible = (id: string) =>
      windowIds.includes(id) && !byId[id]?.minimized;
    raise(
      order.findLast(visible) ??
        order.findLast((id) => windowIds.includes(id)) ??
        firstId,
    );
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <DockItem
          label={label}
          icon={
            <kind.Icon
              className={
                SHELL_APP_IDS.has(appId) ? "size-7 rounded-lg" : undefined
              }
            />
          }
          running
          windowCount={windowIds.length}
          focused={focusedIndex !== -1}
          onClick={activate}
        />
      </ContextMenuTrigger>
      <ContextMenuContent className="w-64">
        <ContextMenuGroup>
          <ContextMenuLabel>{kind.label}</ContextMenuLabel>
          <ContextMenuRadioGroup
            value={focusedIndex !== -1 ? focusedId : null}
            onValueChange={(id: string) => raise(id)}
          >
            {windowIds.map((id) => (
              <DockWindowItem key={id} id={id} />
            ))}
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <CloseAppWindowsItem windowIds={windowIds} />
      </ContextMenuContent>
    </ContextMenu>
  );
}
