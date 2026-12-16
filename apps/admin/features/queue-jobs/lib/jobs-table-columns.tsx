import { createColumnHelper, tableFeatures } from "@tanstack/react-table";
import { formatDate } from "@/lib/date";
import JobActions from "../components/job-actions";
import type { QueueJob } from "./jobs";

export const jobsTableFeatures = tableFeatures({});
const columnHelper = createColumnHelper<typeof jobsTableFeatures, QueueJob>();

const DATE_FORMAT = "MMM d, yyyy, h:mm:ss a";

export const jobsTableColumns = columnHelper.columns([
  columnHelper.accessor("id", {
    header: "Job",
    cell: (info) => (
      <div className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-mono text-xs text-foreground-strong">
          {info.getValue()}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {info.row.original.name}
        </span>
      </div>
    ),
  }),
  columnHelper.accessor("attemptsMade", {
    header: "Attempts",
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
  columnHelper.accessor("timestamp", {
    header: "Added",
    cell: (info) => (
      <span className="whitespace-nowrap text-muted-foreground tabular-nums">
        {formatDate(info.getValue(), DATE_FORMAT)}
      </span>
    ),
  }),
  columnHelper.accessor("finishedOn", {
    header: "Finished",
    cell: (info) => {
      const finishedOn = info.getValue();
      return (
        <span className="whitespace-nowrap text-muted-foreground tabular-nums">
          {finishedOn ? formatDate(finishedOn, DATE_FORMAT) : "—"}
        </span>
      );
    },
  }),
  columnHelper.accessor("failedReason", {
    header: "Error",
    cell: (info) => (
      <span
        className="line-clamp-1 max-w-md text-xs text-destructive-text"
        title={info.getValue() ?? undefined}
      >
        {info.getValue() ?? ""}
      </span>
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => <JobActions job={info.row.original} />,
  }),
]);
