"use client";

import PageHeader from "@/components/shared/page-header";
import PauseQueueButton from "@/features/queues/components/pause-queue-button";
import QueuePausedBadge from "@/features/queues/components/queue-paused-badge";
import RetryFailedButton from "@/features/queues/components/retry-failed-button";
import { useQueue } from "@/features/queues/hooks/use-queue";
import { useQueueName } from "../hooks/use-queue-name";

export default function QueueHeader() {
  const name = useQueueName();
  const { queue } = useQueue(name);

  return (
    <PageHeader
      title={queue?.label ?? name}
      description={
        <span className="flex items-center gap-2">
          <span className="font-mono text-xs">{name}</span>
          <QueuePausedBadge paused={!!queue?.paused} />
        </span>
      }
    >
      <RetryFailedButton name={name} />
      <PauseQueueButton name={name} />
    </PageHeader>
  );
}
