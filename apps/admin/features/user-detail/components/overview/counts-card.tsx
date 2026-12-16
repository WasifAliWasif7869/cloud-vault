"use client";

import SectionCard from "@/components/shared/section-card";
import { formatNumber } from "@/lib/format";
import { useUserDetail } from "../../hooks/use-user-detail";

const COUNT_LABELS = {
  files: "Files",
  folders: "Folders",
  chats: "AI chats",
  driveConnections: "Drive accounts",
} as const;

export default function CountsCard() {
  const { data } = useUserDetail();
  if (!data) return null;

  return (
    <SectionCard title="Content">
      <dl className="grid grid-cols-2 gap-3">
        {(Object.keys(COUNT_LABELS) as (keyof typeof COUNT_LABELS)[]).map(
          (key) => (
            <div
              key={key}
              className="flex flex-col gap-0.5 rounded-lg border border-border bg-muted/40 p-3"
            >
              <dt className="text-xs text-muted-foreground">
                {COUNT_LABELS[key]}
              </dt>
              <dd className="text-xl font-semibold text-foreground-strong tabular-nums">
                {formatNumber(data.counts[key])}
              </dd>
            </div>
          ),
        )}
      </dl>
    </SectionCard>
  );
}
