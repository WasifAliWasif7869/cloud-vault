"use client";

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useDeferredValue, useMemo, useRef } from "react";
import {
  columnCount,
  columnLabel,
  filterRows,
  ROW_HEIGHT,
  SheetRow,
} from "../lib/sheet-rows";
import { useSpreadsheetView } from "../lib/spreadsheet-view-context";

const features = tableFeatures({});
const columnHelper = createColumnHelper<typeof features, SheetRow>();

export default function SheetTable({ rows }: { rows: string[][] }) {
  const { search } = useSpreadsheetView();
  const query = useDeferredValue(search);
  const data = useMemo(() => filterRows(rows, query), [rows, query]);
  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor((row) => String(row.index + 1), {
          id: "row",
          header: "",
        }),
        ...Array.from({ length: columnCount(rows) }, (_, index) =>
          columnHelper.accessor((row) => row.cells[index] ?? "", {
            id: String(index),
            header: columnLabel(index),
          }),
        ),
      ]),
    [rows],
  );

  const table = useTable({ features, columns, data });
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
      <table className="table-fixed border-separate border-spacing-0 text-xs">
        <thead className="sticky top-0 z-10">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th
                  key={header.id}
                  scope="col"
                  className="w-40 border-r border-b border-border bg-surface-3 px-2 py-1.5 text-center font-medium text-muted-foreground first:sticky first:left-0 first:z-10 first:w-14"
                >
                  <table.FlexRender header={header} />
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {paddingTop > 0 && <tr aria-hidden style={{ height: paddingTop }} />}
          {items.map((item) => {
            const row = tableRows[item.index]!;
            return (
              <tr key={row.id} style={{ height: ROW_HEIGHT }}>
                {row.getAllCells().map((cell) => (
                  <td
                    key={cell.id}
                    title={String(cell.getValue())}
                    className="truncate border-r border-b border-border px-2 text-foreground first:sticky first:left-0 first:bg-surface-3 first:text-right first:text-muted-foreground first:tabular-nums"
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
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
