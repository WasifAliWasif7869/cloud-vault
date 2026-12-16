import { del, post } from "@/lib/axios";
import { QUEUES_QUERY_KEY } from "@/features/queues/hooks/use-queues";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useQueueName } from "./use-queue-name";

export const useRetryJob = (jobId: string) => {
  const queue = useQueueName();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      post<BaseApiResponse>(`/admin/queues/${queue}/jobs/${jobId}/retry`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEY });
    },
  });
};

export const useRemoveJob = (jobId: string) => {
  const queue = useQueueName();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      del<BaseApiResponse>(`/admin/queues/${queue}/jobs/${jobId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEY });
    },
  });
};
