import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QUEUES_QUERY_KEY } from "./use-queues";

interface RetryFailedApiResponse extends BaseApiResponse {
  count: number;
}

export const useRetryFailedJobs = (queue: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      post<RetryFailedApiResponse>(`/admin/queues/${queue}/retry-failed`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEY });
    },
  });
};
