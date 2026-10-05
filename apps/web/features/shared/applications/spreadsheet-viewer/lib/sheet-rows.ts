export interface SheetRow {
  index: number;
  cells: string[];
}

export const ROW_HEIGHT = 28;
export const COLUMN_WIDTH = 160;
export const MIN_COLUMN_WIDTH = 48;
export const ROW_HEADER_WIDTH = 56;
export const ROW_HEADER_ID = "row";
export const SHEET_COLUMN_DRAG_TYPE = "application/x-cloudvault-sheet-column";

export type DropSide = "before" | "after";

export const moveColumn = (
  order: string[],
  sourceId: string,
  targetId: string,
  side: DropSide,
) => {
  const next = order.filter((id) => id !== sourceId);
  next.splice(next.indexOf(targetId) + (side === "after" ? 1 : 0), 0, sourceId);
  return next;
};

export const columnCount = (rows: string[][]) =>
  rows.reduce((max, row) => Math.max(max, row.length), 0);

export const columnLabel = (index: number) => {
  let label = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  }
  return label;
};

export const filterRows = (rows: string[][], query: string) => {
  const needle = query.trim().toLowerCase();
  const result: SheetRow[] = [];
  rows.forEach((cells, index) => {
    if (
      !needle ||
      cells.some((cell) =>
        String(cell ?? "")
          .toLowerCase()
          .includes(needle),
      )
    ) {
      result.push({ index, cells });
    }
  });
  return result;
};
