"use client";

import { Button } from "@cloudvault/ui/components/button";
import { XIcon } from "lucide-react";
import type { QueuesTableInstance } from "../lib/queues-table-columns";
import BulkPauseQueuesButton from "./bulk-pause-queues-button";
import BulkRetryFailedButton from "./bulk-retry-failed-button";

export default function QueuesBulkBar({
  table,
}: {
  table: QueuesTableInstance;
}) {
  const names = table.getSelectedRowModel().rows.map((row) => row.id);
  if (names.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
      <span
        role="status"
        className="mr-auto text-sm text-foreground-strong tabular-nums"
      >
        {names.length} selected
      </span>
      <BulkRetryFailedButton names={names} />
      <BulkPauseQueuesButton names={names} paused />
      <BulkPauseQueuesButton names={names} paused={false} />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => table.resetRowSelection()}
      >
        <XIcon />
        Clear
      </Button>
    </div>
  );
}
