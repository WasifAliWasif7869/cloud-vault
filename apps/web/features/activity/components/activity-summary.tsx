import { ArrowRight } from "lucide-react";
import type { ActivityItem } from "../hooks/use-get-activity";
import { getActionMeta } from "../lib/activity";

export default function ActivitySummary({
  activity,
}: {
  activity: ActivityItem;
}) {
  const { label } = getActionMeta(activity.action);
  const { target, metadata } = activity;
  const previousName =
    typeof metadata.previousName === "string" ? metadata.previousName : null;

  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {target && previousName ? (
        <span className="flex min-w-0 items-center gap-1.5 text-sm">
          <span className="truncate text-muted-foreground line-through">
            {previousName}
          </span>
          <ArrowRight
            aria-label="renamed to"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
          <span className="truncate font-medium text-foreground-strong">
            {target.name}
          </span>
        </span>
      ) : target ? (
        <span
          title={target.name}
          className="truncate text-sm font-medium text-foreground-strong"
        >
          {target.name}
        </span>
      ) : null}
    </div>
  );
}
