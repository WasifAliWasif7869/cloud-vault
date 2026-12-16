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
  largestFilesColumns,
  filesTableFeatures,
} from "../lib/files-table-columns";
import type { AdminFile } from "../lib/files";

export default function LargestFilesTable({ files }: { files: AdminFile[] }) {
  const table = useTable({
    features: filesTableFeatures,
    columns: largestFilesColumns,
    data: files,
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="hover:bg-transparent">
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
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
              <TableCell key={cell.id} className="max-w-80">
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
