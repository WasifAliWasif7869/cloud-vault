"use client";

import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import SectionCard from "@/components/shared/section-card";
import { formatBytes } from "@/lib/format";
import { useUserDetail } from "../../hooks/use-user-detail";
import { usagePercent, usageVariant } from "../../lib/user-detail";
import DetailRow from "./detail-row";

export default function StorageCard() {
  const { data } = useUserDetail();
  if (!data) return null;
  const { storage, limits, limitOverrides } = data;
  const percent = usagePercent(storage.used, storage.total);

  return (
    <SectionCard
      title="Storage"
      description={
        limitOverrides.storageBytes !== undefined
          ? "Custom storage limit"
          : "From the plan"
      }
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-2xl font-semibold text-foreground-strong tabular-nums">
            {formatBytes(storage.used)}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {percent}% of {formatBytes(storage.total)}
          </span>
        </div>
        <ProgressBar
          value={percent}
          variant={usageVariant(percent)}
          aria-label="Storage used"
        />
      </div>
      <dl className="mt-3 flex flex-col divide-y divide-border">
        <DetailRow label="Available">{formatBytes(storage.available)}</DetailRow>
        <DetailRow label="Max file size">
          {formatBytes(limits.maxFileBytes)}
        </DetailRow>
        <DetailRow label="Trash keeps files for">
          {limits.trashRetentionDays} days
        </DetailRow>
      </dl>
    </SectionCard>
  );
}
