"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { useGetStorageUsage } from "@/hooks/use-get-storage-usage";
import { useStorageUsageEvents } from "@/hooks/use-storage-usage-events";
import { useSubscription } from "@/hooks/use-subscription";
import { formatBytes } from "@/lib/format";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";

export default function StorageUsage() {
  const { data, isPending } = useGetStorageUsage();
  const { subscription } = useSubscription();
  useStorageUsageEvents();

  if (isPending || !data) {
    return (
      <div data-tour="storage" className="mt-auto border-t-2 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-5 w-12 rounded-4xl" />
        </div>
        <Skeleton className="mt-2 h-1.5 w-full" />
        <Skeleton className="mt-2 h-3 w-28" />
      </div>
    );
  }

  const { used, total } = data.storage;
  const percent = total > 0 ? Math.min((used / total) * 100, 100) : 0;
  const variant =
    percent >= 100 ? "destructive" : percent >= 80 ? "warning" : "primary";

  return (
    <div data-tour="storage" className="mt-auto border-t-2 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">
          Storage
        </p>
        {subscription?.name && (
          <Badge
            variant={PLAN_BADGE_VARIANT[subscription.id]}
            className="shrink-0"
          >
            {subscription.name}
          </Badge>
        )}
      </div>
      <ProgressBar
        value={percent}
        variant={variant}
        className="mt-2"
        getAriaValueText={() =>
          `${formatBytes(used)} of ${formatBytes(total)} used`
        }
      />
      <p className="mt-2 text-xs text-muted-foreground">
        <span className="text-foreground">{formatBytes(used)}</span> of{" "}
        {formatBytes(total)} used
      </p>
    </div>
  );
}
