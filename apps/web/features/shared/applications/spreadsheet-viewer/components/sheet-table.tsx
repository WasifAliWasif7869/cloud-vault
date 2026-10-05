"use client";

import {
  columnOrderingFeature,
  ColumnOrderState,
  columnResizingFeature,
  columnSizingFeature,
  ColumnSizingState,
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import {
  COLUMN_WIDTH,
  columnCount,
  columnLabel,
  filterRows,
  MIN_COLUMN_WIDTH,
  moveColumn,
  ROW_HEADER_ID,
  ROW_HEADER_WIDTH,
  ROW_HEIGHT,
  SheetRow,
} from "../lib/sheet-rows";
import { useSpreadsheetView } from "../lib/spreadsheet-view-context";
import SheetTableHead from "./sheet-table-head";

const features = tableFeatures({
  columnOrderingFeature,
  columnSizingFeature,
  columnResizingFeature,
});
const columnHelper = createColumnHelper<typeof features, SheetRow>();

export default function SheetTable({ rows }: { rows: string[][] }) {
  const { search } = useSpreadsheetView();
  const query = useDeferredValue(search);
  const data = useMemo(() => filterRows(rows, query), [rows, query]);
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>([]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor((row) => String(row.index + 1), {
          id: ROW_HEADER_ID,
          header: "",
          size: ROW_HEADER_WIDTH,
          enableResizing: false,
        }),
        ...Array.from({ length: columnCount(rows) }, (_, index) =>
          columnHelper.accessor((row) => row.cells[index] ?? "", {
            id: String(index),
            header: columnLabel(index),
            size: COLUMN_WIDTH,
            minSize: MIN_COLUMN_WIDTH,
          }),
        ),
      ]),
    [rows],
  );

  const table = useTable({
    features,
    columns,
    data,
    state: { columnOrder, columnSizing },
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    columnResizeMode: "onChange",
  });
  const headers = table.getHeaderGroups()[0]?.headers ?? [];
  const tableRows = table.getRowModel().rows;
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: tableRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 12,
  });
  const items = virtualizer.getVirtualItems();
  const paddingTop = items[0]?.start ?? 0;
  const paddingBottom = virtualizer.getTotalSize() - (items.at(-1)?.end ?? 0);

  return (
    <div ref={scrollRef} className="min-h-0 grow overflow-auto bg-surface-1">
      <table
        className="table-fixed border-separate border-spacing-0 text-xs"
        style={{ width: table.getTotalSize() }}
      >
        <thead className="sticky top-0 z-10">
          <tr>
            {headers.map((header) =>
              header.column.id === ROW_HEADER_ID ? (
                <th
                  key={header.id}
                  scope="col"
                  style={{ width: header.getSize() }}
                  className="sticky left-0 z-10 border-r border-b border-border bg-surface-3"
                />
              ) : (
                <SheetTableHead
                  key={header.id}
                  columnId={header.column.id}
                  label={columnLabel(Number(header.column.id))}
                  width={header.getSize()}
                  isResizing={header.column.getIsResizing()}
                  onResizeStart={header.getResizeHandler()}
                  onResetSize={() => header.column.resetSize()}
                  onMove={(sourceId, side) =>
                    setColumnOrder(
                      moveColumn(
                        headers.map(({ column }) => column.id),
                        sourceId,
                        header.column.id,
                        side,
                      ),
                    )
                  }
                />
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {paddingTop > 0 && <tr aria-hidden style={{ height: paddingTop }} />}
          {items.map((item) => {
            const row = tableRows[item.index]!;
            const cells = row.getAllCellsByColumnId();
            return (
              <tr key={row.id} style={{ height: ROW_HEIGHT }}>
                {headers.map((header) => {
                  const cell = cells[header.column.id]!;
                  return (
                    <td
                      key={cell.id}
                      title={String(cell.getValue())}
                      className="truncate border-r border-b border-border px-2 text-foreground first:sticky first:left-0 first:bg-surface-3 first:text-right first:text-muted-foreground first:tabular-nums"
                    >
                      <table.FlexRender cell={cell} />
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {paddingBottom > 0 && (
            <tr aria-hidden style={{ height: paddingBottom }} />
          )}
        </tbody>
      </table>
      {data.length === 0 && (
        <p className="p-6 text-center text-sm text-muted-foreground">
          No rows match &ldquo;{query}&rdquo;.
        </p>
      )}
    </div>
  );
}
