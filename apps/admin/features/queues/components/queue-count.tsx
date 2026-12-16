import { formatNumber } from "@/lib/format";
import type { JobState } from "../lib/queues";

export default function QueueCount({
  state,
  value,
}: {
  state: JobState;
  value: number;
}) {
  return (
    <span
      data-state={state}
      data-empty={value === 0 || undefined}
      className="tabular-nums text-foreground data-empty:text-muted-foreground/60 data-[state=failed]:not-data-empty:font-medium data-[state=failed]:not-data-empty:text-destructive-text data-[state=active]:not-data-empty:text-info-text"
    >
      {formatNumber(value)}
    </span>
  );
}
