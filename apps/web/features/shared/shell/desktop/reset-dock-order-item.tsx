"use client";

import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { useShellLayout } from "@/stores/use-shell-layout";
import { PanelLeftIcon } from "lucide-react";

export default function ResetDockOrderItem() {
  const isArranged = useShellLayout((state) => state.dockOrder.length > 0);
  const resetDockOrder = useShellLayout((state) => state.resetDockOrder);

  return (
    <ContextMenuItem disabled={!isArranged} onClick={resetDockOrder}>
      <PanelLeftIcon />
      Reset dock order
    </ContextMenuItem>
  );
}
