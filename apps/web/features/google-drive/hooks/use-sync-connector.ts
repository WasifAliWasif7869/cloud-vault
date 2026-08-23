import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CONNECTORS_QUERY_KEY, isConnectorGone } from "../lib/connectors";

export const useSyncConnector = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (connectorId: string) =>
      post<BaseApiResponse>(`/integrations/connectors/${connectorId}/sync`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CONNECTORS_QUERY_KEY });
    },
    onError: async (error) => {
      if (isConnectorGone(error)) {
        await queryClient.invalidateQueries({ queryKey: CONNECTORS_QUERY_KEY });
      }
    },
  });
};
