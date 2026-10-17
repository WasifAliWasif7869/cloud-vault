import type { ActivityItem } from "../hooks/use-get-activity";
import { getSyncSummary } from "../lib/activity";

export default function ActivitySyncSummary({
  activity,
}: {
  activity: ActivityItem;
}) {
  const summary = getSyncSummary(activity);
  if (!summary) return null;

  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      {summary}
    </span>
  );
}
