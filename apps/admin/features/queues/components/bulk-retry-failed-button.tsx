"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RotateCcwIcon } from "lucide-react";
import { useBulkRetryFailedJobs } from "../hooks/use-bulk-retry-failed-jobs";
import { useQueues } from "../hooks/use-queues";
import { notifyBulkResult, queuesLabel, selectQueues } from "../lib/queues";

export default function BulkRetryFailedButton({ names }: { names: string[] }) {
  const { data } = useQueues();
  const { mutate, isPending } = useBulkRetryFailedJobs();
  const targets = selectQueues(data, names)
    .filter((queue) => queue.counts.failed > 0)
    .map((queue) => queue.name);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending || targets.length === 0}
      aria-label={`Retry all failed jobs in ${queuesLabel(targets.length)}`}
      onClick={() =>
        mutate(targets, {
          onSuccess: (result) =>
            notifyBulkResult("Retried failed jobs in", result),
        })
      }
    >
      <RotateCcwIcon />
      Retry failed
    </Button>
  );
}
