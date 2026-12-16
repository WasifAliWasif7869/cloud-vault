"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@cloudvault/ui/components/table";
import { useTable } from "@tanstack/react-table";
import {
  isNumericColumn,
  queuesTableColumns,
  queuesTableFeatures,
} from "../lib/queues-table-columns";
import type { AdminQueue } from "../lib/queues";
import QueuesBulkBar from "./queues-bulk-bar";

export default function QueuesTable({ queues }: { queues: AdminQueue[] }) {
  const table = useTable({
    features: queuesTableFeatures,
    columns: queuesTableColumns,
    data: queues,
    getRowId: (queue) => queue.name,
  });

  return (
    <>
      <QueuesBulkBar table={table} />
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  data-numeric={isNumericColumn(header.column.id) || undefined}
                  className="data-numeric:text-right"
                >
                  <table.FlexRender header={header} />
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              data-state={row.getIsSelected() ? "selected" : undefined}
            >
              {row.getAllCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  data-numeric={isNumericColumn(cell.column.id) || undefined}
                  className="data-numeric:text-right"
                >
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
