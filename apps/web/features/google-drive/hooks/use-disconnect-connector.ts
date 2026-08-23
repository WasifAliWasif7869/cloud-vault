import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CONNECTORS_QUERY_KEY, isConnectorGone } from "../lib/connectors";

export const useDisconnectConnector = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (connectorId: string) =>
      del<BaseApiResponse>(`/integrations/connectors/${connectorId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CONNECTORS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
    onError: async (error) => {
      if (isConnectorGone(error)) {
        await queryClient.invalidateQueries({ queryKey: CONNECTORS_QUERY_KEY });
      }
    },
  });
};
