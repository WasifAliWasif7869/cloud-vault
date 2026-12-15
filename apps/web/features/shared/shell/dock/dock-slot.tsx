"use client";

import { useShellLayout } from "@/stores/use-shell-layout";
import { type DragEvent, type PropsWithChildren, useState } from "react";
import {
  DOCK_APP_DRAG_TYPE,
  moveInOrder,
  rememberOrder,
} from "../lib/shell-layout";

type DropSide = "before" | "after";

export default function DockSlot({
  appId,
  visibleIds,
  children,
}: PropsWithChildren<{ appId: string; visibleIds: string[] }>) {
  const [dropSide, setDropSide] = useState<DropSide | null>(null);
  const [dragging, setDragging] = useState(false);

  const sideOf = (e: DragEvent<HTMLElement>): DropSide => {
    const bounds = e.currentTarget.getBoundingClientRect();
    return e.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    const sourceId = e.dataTransfer.getData(DOCK_APP_DRAG_TYPE);
    setDropSide(null);
    if (!sourceId || sourceId === appId) return;
    e.preventDefault();
    const { dockOrder, setDockOrder } = useShellLayout.getState();
    setDockOrder(
      rememberOrder(
        moveInOrder(visibleIds, sourceId, appId, sideOf(e)),
        dockOrder,
      ),
    );
  };

  return (
    <div
      draggable
      data-dock-app={appId}
      data-drop={dropSide ?? undefined}
      data-dragging={dragging || undefined}
      className="relative transition-opacity duration-(--duration-fast) ease-out-quad before:pointer-events-none before:absolute before:inset-x-2 before:h-0.5 before:rounded-full before:bg-primary before:opacity-0 data-dragging:opacity-40 data-[drop=after]:before:-bottom-0.5 data-[drop=after]:before:opacity-100 data-[drop=before]:before:-top-0.5 data-[drop=before]:before:opacity-100"
      onDragStart={(e) => {
        e.dataTransfer.setData(DOCK_APP_DRAG_TYPE, appId);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(DOCK_APP_DRAG_TYPE)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setDropSide(sideOf(e));
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDropSide(null);
        }
      }}
      onDrop={handleDrop}
    >
      {children}
    </div>
  );
}
