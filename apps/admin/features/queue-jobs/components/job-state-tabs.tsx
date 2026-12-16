"use client";

import { TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import { QueryTabs } from "@/components/shared/query-tabs";
import { JOB_STATE_LABEL, JOB_STATES } from "@/features/queues/lib/queues";
import { useQueue } from "@/features/queues/hooks/use-queue";
import { usePageParam } from "@/hooks/use-page-param";
import { formatNumber } from "@/lib/format";
import { useQueueName } from "../hooks/use-queue-name";

export default function JobStateTabs() {
  const { queue } = useQueue(useQueueName());
  const { setPage } = usePageParam();

  return (
    <QueryTabs
      queryKey="state"
      defaultValue="failed"
      onChange={() => setPage(null)}
      className="border-b border-border px-3 pt-2"
    >
      <TabsList variant="line" className="h-9 gap-1 p-0">
        {JOB_STATES.map((state) => (
          <TabsTrigger
            key={state}
            value={state}
            className="relative flex h-full cursor-pointer items-center gap-1.5 px-2.5 text-sm text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:rounded-full hover:text-foreground-strong data-active:text-foreground-strong data-active:after:bg-primary"
          >
            {JOB_STATE_LABEL[state]}
            {queue && (
              <span className="rounded-md bg-muted px-1.5 text-xs tabular-nums text-muted-foreground">
                {formatNumber(queue.counts[state])}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </QueryTabs>
  );
}
