import { formatDate, formatRelativeTime } from "@/lib/date";
import type { PropsWithChildren } from "react";
import type { ActivityItem } from "../hooks/use-get-activity";

export default function ActivityRow({
  activity,
  children,
}: PropsWithChildren<{ activity: ActivityItem }>) {
  return (
    <li className="group flex items-start gap-3 px-4 py-3 transition-colors duration-(--duration-fast) hover:bg-muted/40">
      {children}
      <time
        dateTime={activity.createdAt}
        title={`${formatDate(activity.createdAt, "MMM d, yyyy, h:mm:ss a")} (${formatRelativeTime(activity.createdAt)})`}
        className="shrink-0 pt-0.5 text-xs text-muted-foreground tabular-nums"
      >
        {formatDate(activity.createdAt, "h:mm a")}
      </time>
    </li>
  );
}
