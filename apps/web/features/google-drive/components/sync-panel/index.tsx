"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { formatRelativeTime } from "@/lib/date";
import { useActiveConnector } from "../../hooks/use-active-connector";
import { useConnectorStats } from "../../hooks/use-connector-stats";
import CategoryBreakdown from "./category-breakdown";
import SyncProgress from "./sync-progress";
import SyncStatusCounts from "./sync-status-counts";
import ViewActivityLink from "./view-activity-link";

function ConnectorSyncPanelContent({ connectorId }: { connectorId: string }) {
  const { data: stats, isPending } = useConnectorStats(connectorId);

  if (isPending || !stats) {
    return <Skeleton className="mx-2 mt-2 h-20 rounded-lg" />;
  }

  return (
    <section
      aria-label="Google Drive sync"
      className="mx-2 mt-2 grid gap-3 rounded-lg border border-border bg-card p-3 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <SyncProgress stats={stats} />
        <SyncStatusCounts stats={stats} />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <CategoryBreakdown stats={stats} />
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {stats.lastSyncedAt
              ? `Last synced ${formatRelativeTime(stats.lastSyncedAt)}`
              : "Waiting for the first sync"}
          </span>
          <ViewActivityLink />
        </div>
      </div>
    </section>
  );
}

export default function ConnectorSyncPanel() {
  const connector = useActiveConnector();
  if (!connector) return null;
  return (
    <ConnectorSyncPanelContent
      key={connector.connectorId}
      connectorId={connector.connectorId}
    />
  );
}
