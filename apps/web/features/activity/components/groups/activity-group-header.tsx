import type { PropsWithChildren } from "react";

export default function ActivityGroupHeader({
  count,
  children,
}: PropsWithChildren<{ count: number }>) {
  return (
    <h3 className="flex items-baseline gap-2 px-1 pb-2">
      <span className="text-sm font-semibold text-foreground-strong">
        {children}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {count} {count === 1 ? "event" : "events"}
      </span>
    </h3>
  );
}
