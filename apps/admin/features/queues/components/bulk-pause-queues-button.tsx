"use client";

import { Button } from "@cloudvault/ui/components/button";
import { PauseIcon, PlayIcon } from "lucide-react";
import { useBulkPauseQueues } from "../hooks/use-bulk-pause-queues";
import { useQueues } from "../hooks/use-queues";
import { notifyBulkResult, queuesLabel, selectQueues } from "../lib/queues";

export default function BulkPauseQueuesButton({
  names,
  paused,
}: {
  names: string[];
  paused: boolean;
}) {
  const { data } = useQueues();
  const { mutate, isPending } = useBulkPauseQueues();
  const targets = selectQueues(data, names)
    .filter((queue) => queue.paused !== paused)
    .map((queue) => queue.name);
  const verb = paused ? "Paused" : "Resumed";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending || targets.length === 0}
      aria-label={`${paused ? "Pause" : "Resume"} ${queuesLabel(targets.length)}`}
      onClick={() =>
        mutate(
          { names: targets, paused },
          { onSuccess: (result) => notifyBulkResult(verb, result) },
        )
      }
    >
      {paused ? <PauseIcon /> : <PlayIcon />}
      {paused ? "Pause" : "Resume"}
    </Button>
  );
}
