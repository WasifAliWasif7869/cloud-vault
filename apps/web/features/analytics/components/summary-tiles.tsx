"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatBytes } from "@/lib/format";
import { Files, Folder, HardDrive, TrendingUp } from "lucide-react";
import { useAnalyticsSummary } from "../hooks/use-analytics-summary";
import { formatChange } from "../lib/analytics";
import StatTile from "./stat-tile";

const TILE_GRID = "grid gap-3 sm:grid-cols-2 xl:grid-cols-4";

export default function SummaryTiles() {
  const { data, isPending } = useAnalyticsSummary();

  if (isPending || !data) {
    return (
      <div className={TILE_GRID}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  const { totals, quota, deltas } = data;
  const filesTrend =
    deltas.files.changePercent > 0
      ? "up"
      : deltas.files.changePercent < 0
        ? "down"
        : "flat";

  return (
    <div className={TILE_GRID}>
      <StatTile
        label="Stored"
        value={formatBytes(quota.used)}
        hint={`${quota.percentUsed}% of ${formatBytes(quota.total)}`}
        icon={HardDrive}
      />
      <StatTile
        label="Files"
        value={totals.files.toLocaleString()}
        hint={`${totals.folders.toLocaleString()} folders`}
        icon={Files}
      />
      <StatTile
        label={`Added (${deltas.windowDays}d)`}
        value={deltas.files.current.toLocaleString()}
        hint={`${formatChange(deltas.files.changePercent)} vs previous ${deltas.windowDays} days`}
        icon={TrendingUp}
        trend={filesTrend}
      />
      <StatTile
        label="Headroom"
        value={formatBytes(quota.available)}
        hint={
          quota.daysUntilFull === null
            ? "No recent growth to project from"
            : `~${quota.daysUntilFull.toLocaleString()} days at current pace`
        }
        icon={Folder}
      />
    </div>
  );
}
