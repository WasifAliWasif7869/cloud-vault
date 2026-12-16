"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { CloudOffIcon } from "lucide-react";
import EmptyState from "@/components/shared/empty-state";
import SectionCard from "@/components/shared/section-card";
import { formatRelativeTime } from "@/lib/date";
import { useUserDetail } from "../../hooks/use-user-detail";
import { CONNECTOR_STATUS } from "../../lib/user-detail";

export default function ConnectorsCard() {
  const { data } = useUserDetail();
  if (!data) return null;

  return (
    <SectionCard
      title="Google Drive"
      description={`${data.connectors.length} of ${data.limits.driveConnections} allowed`}
    >
      {data.connectors.length === 0 ? (
        <EmptyState
          icon={<CloudOffIcon />}
          title="No Drive accounts"
          className="py-4"
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {data.connectors.map((connector) => {
            const status = connector.status
              ? CONNECTOR_STATUS[connector.status]
              : undefined;
            return (
              <li
                key={connector.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm text-foreground">
                    {connector.accountEmail}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {connector.lastSyncedAt
                      ? `Synced ${formatRelativeTime(connector.lastSyncedAt)}`
                      : "Never synced"}
                  </span>
                </div>
                <Badge variant={status?.variant ?? "neutral"}>
                  {status?.label ?? connector.status ?? "Unknown"}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
