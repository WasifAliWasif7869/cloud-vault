import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CONNECTORS_QUERY_KEY,
  isConnectorGone,
  type Connector,
} from "../lib/connectors";

export type RenameConnectorPayload = {
  connectorId: string;
  name: string;
};

export interface RenameConnectorApiResponse extends BaseApiResponse {
  connector: Connector;
}

export const useRenameConnector = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ connectorId, name }: RenameConnectorPayload) =>
      patch<RenameConnectorApiResponse>(
        `/integrations/connectors/${connectorId}`,
        { name },
      ),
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
