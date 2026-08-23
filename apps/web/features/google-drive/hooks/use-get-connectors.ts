import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CONNECTORS_QUERY_KEY, type Connector } from "../lib/connectors";

export interface GetConnectorsApiResponse extends BaseApiResponse {
  connectors: Connector[];
}

export const useGetConnectors = () => {
  return useQuery({
    queryKey: CONNECTORS_QUERY_KEY,
    queryFn: async () => {
      const response = await get<GetConnectorsApiResponse>(
        "/integrations/connectors",
      );
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
