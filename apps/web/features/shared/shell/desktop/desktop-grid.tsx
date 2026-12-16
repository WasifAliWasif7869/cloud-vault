"use client";

import { ContextMenuTrigger } from "@cloudvault/ui/components/context-menu";
import { type DesktopCell, useShellLayout } from "@/stores/use-shell-layout";
import { type DragEvent, useRef, useState } from "react";
import { useDesktopGridSize } from "../hooks/use-desktop-grid-size";
import { useShellApps } from "../hooks/use-shell-apps";
import {
  DESKTOP_APP_DRAG_TYPE,
  DESKTOP_GRID,
  desktopCellAt,
  fitsDesktopGrid,
  isSameCell,
} from "../lib/shell-layout";
import DesktopIcon from "./desktop-icon";

const renderedCells = (grid: HTMLElement) =>
  Object.fromEntries(
    [...grid.querySelectorAll<HTMLElement>("[data-desktop-app]")].map(
      (icon) => {
        const bounds = icon.getBoundingClientRect();
        return [
          icon.dataset.desktopApp!,
          desktopCellAt(
            grid,
            bounds.left + bounds.width / 2,
            bounds.top + bounds.height / 2,
          ),
        ];
      },
    ),
  ) as Record<string, DesktopCell>;

export default function DesktopGrid() {
  const gridRef = useRef<HTMLElement>(null);
  const gridSize = useDesktopGridSize(gridRef);
  const desktopCells = useShellLayout((state) => state.desktopCells);
  const apps = useShellApps();
  const [dropCell, setDropCell] = useState<DesktopCell | null>(null);

  const cellOf = (appId: string) => {
    const cell = desktopCells[appId];
    return cell && gridSize && fitsDesktopGrid(cell, gridSize)
      ? cell
      : undefined;
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    if (!e.dataTransfer.types.includes(DESKTOP_APP_DRAG_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const next = desktopCellAt(e.currentTarget, e.clientX, e.clientY);
    setDropCell((current) =>
      current && isSameCell(current, next) ? current : next,
    );
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    const sourceId = e.dataTransfer.getData(DESKTOP_APP_DRAG_TYPE);
    setDropCell(null);
    if (!sourceId) return;
    e.preventDefault();
    const target = desktopCellAt(e.currentTarget, e.clientX, e.clientY);
    const cells = renderedCells(e.currentTarget);
    const origin = cells[sourceId];
    const occupant = Object.keys(cells).find(
      (id) => id !== sourceId && isSameCell(cells[id], target),
    );
    if (occupant && origin) cells[occupant] = origin;
    cells[sourceId] = target;
    useShellLayout.getState().setDesktopCells(cells);
  };

  return (
    <ContextMenuTrigger
      render={<nav ref={gridRef} />}
      aria-label="Desktop"
      className="absolute inset-0 grid grid-flow-col grid-cols-[repeat(auto-fill,96px)] grid-rows-[repeat(auto-fill,104px)] gap-2 p-4"
      onDragOver={handleDragOver}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setDropCell(null);
        }
      }}
      onDrop={handleDrop}
    >
      {apps.map((app) => (
        <DesktopIcon key={app.id} app={app} cell={cellOf(app.id)} />
      ))}
      {dropCell && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-xl bg-primary/15 ring-1 ring-primary/50"
          style={{
            left:
              DESKTOP_GRID.padding +
              (dropCell.column - 1) *
                (DESKTOP_GRID.cellWidth + DESKTOP_GRID.gap),
            top:
              DESKTOP_GRID.padding +
              (dropCell.row - 1) * (DESKTOP_GRID.cellHeight + DESKTOP_GRID.gap),
            width: DESKTOP_GRID.cellWidth,
            height: DESKTOP_GRID.cellHeight,
          }}
        />
      )}
    </ContextMenuTrigger>
  );
}
