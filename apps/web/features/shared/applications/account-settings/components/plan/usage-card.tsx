"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { useGetUsage } from "@/hooks/use-get-usage";
import { useFeatureFlags } from "@/hooks/use-public-settings";
import { formatDate } from "@/lib/date";
import { getDailyUsageItems, getPlanLimitRows } from "../../lib/usage";
import UsageMeter from "./usage-meter";

export default function UsageCard() {
  const { data, isPending } = useGetUsage();
  const features = useFeatureFlags();

  if (isPending || !data) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  const { limits, today, resetsAt } = data.usage;
  const items = getDailyUsageItems(features);

  return (
    <section className="@container flex flex-col gap-5 rounded-xl border border-border bg-muted/40 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base">Today&apos;s usage</h3>
        <p className="text-xs text-muted-foreground">
          Resets {formatDate(resetsAt, "MMM d, yyyy, h:mm a")}
        </p>
      </div>

      {items.length > 0 && (
        <ul className="grid gap-x-8 gap-y-4 @xl:grid-cols-2">
          {items.map((item) => (
            <UsageMeter
              key={item.key}
              label={item.label}
              used={today[item.key]}
              limit={limits[item.key]}
            />
          ))}
        </ul>
      )}

      <dl className="grid gap-x-8 gap-y-2 border-t border-border pt-4 text-sm @xl:grid-cols-2">
        {getPlanLimitRows(limits, features).map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-4"
          >
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="text-foreground-strong">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
