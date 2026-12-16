import { createColumnHelper, tableFeatures } from "@tanstack/react-table";
import NextLink from "next/link";
import type { Route } from "next";
import PauseQueueButton from "../components/pause-queue-button";
import QueueCount from "../components/queue-count";
import QueuePausedBadge from "../components/queue-paused-badge";
import RetryFailedButton from "../components/retry-failed-button";
import { JOB_STATE_LABEL, JOB_STATES, type AdminQueue } from "./queues";

export const queuesTableFeatures = tableFeatures({});
const columnHelper = createColumnHelper<typeof queuesTableFeatures, AdminQueue>();

export const queuesTableColumns = columnHelper.columns([
  columnHelper.accessor("label", {
    header: "Queue",
    cell: (info) => (
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex min-w-0 flex-col leading-tight">
          <NextLink
            href={`/queues/${info.row.original.name}` as Route}
            className="truncate font-medium text-foreground-strong hover:underline"
          >
            {info.getValue()}
          </NextLink>
          <span className="truncate font-mono text-xs text-muted-foreground">
            {info.row.original.name}
          </span>
        </div>
        <QueuePausedBadge paused={info.row.original.paused} />
      </div>
    ),
  }),
  ...JOB_STATES.map((state) =>
    columnHelper.accessor((queue) => queue.counts[state], {
      id: state,
      header: JOB_STATE_LABEL[state],
      cell: (info) => <QueueCount state={state} value={info.getValue()} />,
    }),
  ),
  columnHelper.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: (info) => (
      <div className="flex justify-end gap-1.5">
        <RetryFailedButton name={info.row.original.name} />
        <PauseQueueButton name={info.row.original.name} />
      </div>
    ),
  }),
]);
