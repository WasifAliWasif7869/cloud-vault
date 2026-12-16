import { createColumnHelper, tableFeatures } from "@tanstack/react-table";
import { formatDate, formatRelativeTime } from "@/lib/date";
import { formatBytes } from "@/lib/format";
import FileNameCell from "../components/file-name-cell";
import FileOwnerCell from "../components/file-owner-cell";
import RetryFileButton from "../components/retry-file-button";
import type { AdminFile, FailedFile } from "./files";

export const filesTableFeatures = tableFeatures({});
const failedHelper = createColumnHelper<typeof filesTableFeatures, FailedFile>();
const largestHelper = createColumnHelper<typeof filesTableFeatures, AdminFile>();

const sizeCell = (bytes: number) => (
  <span className="tabular-nums">{formatBytes(bytes)}</span>
);

export const failedFilesColumns = failedHelper.columns([
  failedHelper.accessor("name", {
    header: "File",
    cell: (info) => <FileNameCell file={info.row.original} />,
  }),
  failedHelper.accessor("size", {
    header: "Size",
    cell: (info) => sizeCell(info.getValue()),
  }),
  failedHelper.accessor("owner", {
    header: "Owner",
    cell: (info) => <FileOwnerCell owner={info.getValue()} />,
  }),
  failedHelper.accessor("failedAt", {
    header: "Failed",
    cell: (info) => {
      const failedAt = info.getValue();
      return (
        <span
          className="whitespace-nowrap text-muted-foreground"
          title={failedAt ? formatDate(failedAt, "MMM d, yyyy, h:mm a") : undefined}
        >
          {failedAt ? formatRelativeTime(failedAt) : "—"}
        </span>
      );
    },
  }),
  failedHelper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => (
      <div className="flex justify-end">
        <RetryFileButton file={info.row.original} />
      </div>
    ),
  }),
]);

export const largestFilesColumns = largestHelper.columns([
  largestHelper.display({
    id: "rank",
    header: "#",
    cell: (info) => (
      <span className="text-muted-foreground tabular-nums">
        {info.row.index + 1}
      </span>
    ),
  }),
  largestHelper.accessor("name", {
    header: "File",
    cell: (info) => <FileNameCell file={info.row.original} />,
  }),
  largestHelper.accessor("size", {
    header: "Size",
    cell: (info) => sizeCell(info.getValue()),
  }),
  largestHelper.accessor("owner", {
    header: "Owner",
    cell: (info) => <FileOwnerCell owner={info.getValue()} />,
  }),
  largestHelper.accessor("createdAt", {
    header: "Uploaded",
    cell: (info) => (
      <span className="whitespace-nowrap text-muted-foreground tabular-nums">
        {formatDate(info.getValue(), "MMM d, yyyy")}
      </span>
    ),
  }),
]);
