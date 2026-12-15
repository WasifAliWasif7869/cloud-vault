import type { DesktopCell } from "@/stores/use-shell-layout";

export const DOCK_APP_DRAG_TYPE = "application/x-cloudvault-dock-app";
export const DESKTOP_APP_DRAG_TYPE = "application/x-cloudvault-desktop-app";

export const DESKTOP_GRID = {
  cellWidth: 96,
  cellHeight: 104,
  gap: 8,
  padding: 16,
} as const;

export interface DesktopGridSize {
  columns: number;
  rows: number;
}

export const orderByPreference = (ids: string[], preferred: string[]) => {
  const rank = (id: string) => {
    const index = preferred.indexOf(id);
    return index === -1 ? preferred.length + ids.indexOf(id) : index;
  };
  return [...ids].sort((a, b) => rank(a) - rank(b));
};

export const rememberOrder = (visible: string[], previous: string[]) => [
  ...visible,
  ...previous.filter((id) => !visible.includes(id)),
];

export const moveInOrder = (
  order: string[],
  sourceId: string,
  targetId: string,
  side: "before" | "after",
) => {
  const next = order.filter((id) => id !== sourceId);
  const targetIndex = next.indexOf(targetId);
  if (targetIndex === -1) return order;
  next.splice(targetIndex + (side === "after" ? 1 : 0), 0, sourceId);
  return next;
};

const trackCount = (size: number, cell: number) =>
  Math.max(
    Math.floor(
      (size - DESKTOP_GRID.padding * 2 + DESKTOP_GRID.gap) /
        (cell + DESKTOP_GRID.gap),
    ),
    1,
  );

export const desktopGridSize = (width: number, height: number) => ({
  columns: trackCount(width, DESKTOP_GRID.cellWidth),
  rows: trackCount(height, DESKTOP_GRID.cellHeight),
});

export const desktopCellAt = (
  grid: HTMLElement,
  clientX: number,
  clientY: number,
): DesktopCell => {
  const bounds = grid.getBoundingClientRect();
  const { columns, rows } = desktopGridSize(bounds.width, bounds.height);
  const toTrack = (offset: number, cell: number, count: number) =>
    Math.min(
      Math.max(
        Math.floor(
          (offset - DESKTOP_GRID.padding) / (cell + DESKTOP_GRID.gap),
        ) + 1,
        1,
      ),
      count,
    );
  return {
    column: toTrack(clientX - bounds.left, DESKTOP_GRID.cellWidth, columns),
    row: toTrack(clientY - bounds.top, DESKTOP_GRID.cellHeight, rows),
  };
};

export const isSameCell = (a: DesktopCell, b: DesktopCell) =>
  a.column === b.column && a.row === b.row;

export const fitsDesktopGrid = (cell: DesktopCell, size: DesktopGridSize) =>
  cell.column <= size.columns && cell.row <= size.rows;
