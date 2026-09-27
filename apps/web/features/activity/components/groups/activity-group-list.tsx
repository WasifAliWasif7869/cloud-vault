import type { PropsWithChildren } from "react";

export default function ActivityGroupList({ children }: PropsWithChildren) {
  return (
    <ol className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border">
      {children}
    </ol>
  );
}
