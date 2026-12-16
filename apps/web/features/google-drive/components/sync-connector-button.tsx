"use client";

import { Button } from "@cloudvault/ui/components/button";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useGetConnectors } from "../hooks/use-get-connectors";
import { useSyncConnector } from "../hooks/use-sync-connector";

export default function SyncConnectorButton({
  connectorId,
}: {
  connectorId: string;
}) {
  const { data } = useGetConnectors();
  const { mutate, isPending } = useSyncConnector();

  const connector = data?.connectors.find(
    (item) => item.connectorId === connectorId,
  );

  if (!connector) return null;

  const isSyncing = isPending || connector.status === "syncing";

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isSyncing}
      onClick={() =>
        mutate(connectorId, {
          onSuccess: () => toast.success(`Syncing ${connector.name}…`),
        })
      }
    >
      <RefreshCw
        data-spinning={isSyncing || undefined}
        className="data-spinning:animate-spin"
      />
      Sync now
    </Button>
  );
}
