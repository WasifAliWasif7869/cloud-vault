import { useSocketEvent } from "@/hooks/use-socket-event";
import { get } from "@/lib/axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ConnectorStats, connectorStatsQueryKey } from "../lib/connectors";

interface ConnectorStatsApiResponse extends BaseApiResponse {
  stats: ConnectorStats;
}

export const useConnectorStats = (connectorId: string) => {
  const queryClient = useQueryClient();
  const queryKey = connectorStatsQueryKey(connectorId);
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey });
  };

  useSocketEvent("drive-sync-updated", (event) => {
    if ((event as { connectorId: string }).connectorId === connectorId) {
      refresh();
    }
  });
  useSocketEvent("documents-updated", refresh);

  return useQuery({
    queryKey,
    queryFn: async () =>
      (
        await get<ConnectorStatsApiResponse>(
          `/integrations/connectors/${connectorId}/stats`,
        )
      ).data.stats,
  });
};
