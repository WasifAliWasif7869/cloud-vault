"use client";

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@cloudvault/ui/components/table";
import { useTable } from "@tanstack/react-table";
import type { QueueJob } from "../lib/jobs";
import { jobsTableColumns, jobsTableFeatures } from "../lib/jobs-table-columns";
import JobRow from "./job-row";

export default function JobsTable({ jobs }: { jobs: QueueJob[] }) {
  const table = useTable({
    features: jobsTableFeatures,
    columns: jobsTableColumns,
    data: jobs,
  });
  const headers = table.getHeaderGroups()[0]?.headers ?? [];

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="w-10">
            <span className="sr-only">Details</span>
          </TableHead>
          {headers.map((header) => (
            <TableHead key={header.id}>
              <table.FlexRender header={header} />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <JobRow key={row.id} job={row.original} colSpan={headers.length + 1}>
            {row.getAllCells().map((cell) => (
              <td key={cell.id} className="px-3 py-2 align-middle">
                <table.FlexRender cell={cell} />
              </td>
            ))}
          </JobRow>
        ))}
      </TableBody>
    </Table>
  );
}
