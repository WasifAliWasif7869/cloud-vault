export interface SheetRow {
  index: number;
  cells: string[];
}

export const ROW_HEIGHT = 28;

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
