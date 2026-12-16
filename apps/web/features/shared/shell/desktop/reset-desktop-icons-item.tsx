"use client";

import { ContextMenuItem } from "@cloudvault/ui/components/context-menu";
import { useShellLayout } from "@/stores/use-shell-layout";
import { LayoutGridIcon } from "lucide-react";

export default function ResetDesktopIconsItem() {
  const isArranged = useShellLayout(
    (state) => Object.keys(state.desktopCells).length > 0,
  );
  const resetDesktopCells = useShellLayout((state) => state.resetDesktopCells);

  return (
    <ContextMenuItem disabled={!isArranged} onClick={resetDesktopCells}>
      <LayoutGridIcon />
      Reset icon positions
    </ContextMenuItem>
  );
}
