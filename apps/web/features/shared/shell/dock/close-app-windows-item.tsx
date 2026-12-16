"use client";

import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { useWindowsStore } from "@/stores/use-windows-store";

export default function CloseAppWindowsItem({
  windowIds,
}: {
  windowIds: string[];
}) {
  const closeWindow = useWindowsStore((state) => state.closeWindow);

  return (
    <ContextMenuItem onClick={() => windowIds.forEach(closeWindow)}>
      {windowIds.length > 1 ? `Close ${windowIds.length} windows` : "Close"}
    </ContextMenuItem>
  );
}
