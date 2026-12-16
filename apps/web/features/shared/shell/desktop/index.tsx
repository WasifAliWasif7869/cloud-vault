"use client";

import { ContextMenu, ContextMenuContent } from "@cloudvault/ui/components/context-menu";
import DesktopGrid from "./desktop-grid";
import ResetDesktopIconsItem from "./reset-desktop-icons-item";
import ResetDockOrderItem from "./reset-dock-order-item";

export default function Desktop() {
  return (
    <ContextMenu>
      <DesktopGrid />
      <ContextMenuContent>
        <ResetDesktopIconsItem />
        <ResetDockOrderItem />
      </ContextMenuContent>
    </ContextMenu>
  );
}
