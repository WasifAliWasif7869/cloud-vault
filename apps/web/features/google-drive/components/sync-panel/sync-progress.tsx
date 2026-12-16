import { ProgressBar } from "@cloudvault/ui/components/progress-bar";
import { formatBytes } from "@/lib/format";
import type { ConnectorStats } from "../../lib/connectors";

export default function SyncProgress({ stats }: { stats: ConnectorStats }) {
  const syncable = stats.totals.files - stats.sync.unsupported;
  const percent = syncable > 0 ? (stats.sync.synced / syncable) * 100 : 100;
  const isDone = stats.sync.synced >= syncable;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="flex items-baseline gap-2 text-sm">
        <span className="font-medium text-foreground-strong tabular-nums">
          {isDone
            ? "Everything is synced"
            : `${stats.sync.synced} of ${syncable} files synced`}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {stats.totals.files} files · {stats.totals.folders} folders ·{" "}
          {formatBytes(stats.totals.bytes)}
        </span>
      </p>
      <ProgressBar
        value={percent}
        variant={
          stats.sync.failed > 0 ? "warning" : isDone ? "success" : "info"
        }
        aria-label="Google Drive sync progress"
      />
    </div>
  );
}
