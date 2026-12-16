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
  queuesTableColumns,
  queuesTableFeatures,
} from "../lib/queues-table-columns";
import type { AdminQueue } from "../lib/queues";

export default function QueuesTable({ queues }: { queues: AdminQueue[] }) {
  const table = useTable({
    features: queuesTableFeatures,
    columns: queuesTableColumns,
    data: queues,
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="hover:bg-transparent">
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                data-numeric={header.column.id !== "label" || undefined}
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
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell
                key={cell.id}
                data-numeric={cell.column.id !== "label" || undefined}
                className="data-numeric:text-right"
              >
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
