import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";
import { QUEUES_REFRESH_MS, type AdminQueue } from "../lib/queues";

interface QueuesApiResponse extends BaseApiResponse {
  queues: AdminQueue[];
}

export const QUEUES_QUERY_KEY = [...ADMIN_QUERY_KEY, "queues"];

export const useQueues = () => {
  return useQuery({
    queryKey: QUEUES_QUERY_KEY,
    queryFn: async () => {
      const response = await get<QueuesApiResponse>("/admin/queues");
      return response.data.queues;
    },
    refetchInterval: QUEUES_REFRESH_MS,
  });
};
