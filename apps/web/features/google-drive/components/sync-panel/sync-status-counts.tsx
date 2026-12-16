import { Badge } from "@cloudvault/ui/components/badge";
import type { ConnectorStats } from "../../lib/connectors";
import { SYNC_COUNT_BADGES } from "./lib/sync-panel";

export default function SyncStatusCounts({ stats }: { stats: ConnectorStats }) {
  const counts = SYNC_COUNT_BADGES.filter(({ key }) => stats.sync[key] > 0);
  if (!counts.length) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {counts.map(({ key, label, badge }) => (
        <Badge key={key} variant={badge} title={label(stats.sync[key])}>
          <span
            data-active={key === "syncing" || key === "processing" || undefined}
            className="size-1.5 rounded-full bg-current data-active:animate-pulse"
          />
          {label(stats.sync[key])}
        </Badge>
      ))}
    </div>
  );
}
