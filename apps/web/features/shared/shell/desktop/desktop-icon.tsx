"use client";

import type { DesktopCell } from "@/stores/use-shell-layout";
import { useState } from "react";
import { useAppLauncher } from "../hooks/use-app-launcher";
import type { ShellApp } from "../lib/apps";
import { DESKTOP_APP_DRAG_TYPE } from "../lib/shell-layout";

export default function DesktopIcon({
  app,
  cell,
}: {
  app: ShellApp;
  cell?: DesktopCell;
}) {
  const { open } = useAppLauncher(app);
  const [dragging, setDragging] = useState(false);

  return (
    <button
      type="button"
      draggable
      data-desktop-app={app.id}
      data-dragging={dragging || undefined}
      style={cell ? { gridColumn: cell.column, gridRow: cell.row } : undefined}
      onDoubleClick={open}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        open();
      }}
      onDragStart={(e) => {
        e.dataTransfer.setData(DESKTOP_APP_DRAG_TYPE, app.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      className="flex w-22 flex-col items-center gap-1.5 self-start justify-self-center rounded-lg p-2 text-center transition-[background-color,opacity] duration-(--duration-fast) ease-out-quad hover:bg-accent focus-visible:bg-selection focus-visible:outline-2 focus-visible:outline-ring data-dragging:opacity-40"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-surface-3/80 shadow-window [&_svg]:size-9">
        <app.Icon className="rounded-lg" />
      </span>
      <span className="line-clamp-2 text-xs font-medium text-foreground-strong [text-shadow:0_1px_2px_rgb(0_0_0/0.8)]">
        {app.label}
      </span>
    </button>
  );
}
