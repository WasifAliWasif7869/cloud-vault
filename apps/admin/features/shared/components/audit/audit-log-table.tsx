"use client";

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@cloudvault/ui/components/table";
import { useTable } from "@tanstack/react-table";
import type { AuditEntry } from "../../types/audit";
import {
  AUDIT_COLUMN_CLASS,
  auditTableColumns,
  auditTableFeatures,
} from "./audit-table-columns";
import AuditEntryRow from "./audit-entry-row";

export default function AuditLogTable({ entries }: { entries: AuditEntry[] }) {
  const table = useTable({
    features: auditTableFeatures,
    columns: auditTableColumns,
    data: entries,
  });
  const headers = table.getHeaderGroups()[0]?.headers ?? [];

  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-10">
            <span className="sr-only">Details</span>
          </TableHead>
          {headers.map((header) => (
            <TableHead
              key={header.id}
              className={AUDIT_COLUMN_CLASS[header.column.id]}
            >
              <table.FlexRender header={header} />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <AuditEntryRow
            key={row.id}
            entry={row.original}
            colSpan={headers.length + 1}
          >
            {row.getAllCells().map((cell) => (
              <td key={cell.id} className="truncate px-3 py-2 align-middle">
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </AuditEntryRow>
        ))}
      </TableBody>
    </Table>
  );
}
