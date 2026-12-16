import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QUEUES_QUERY_KEY } from "./use-queues";

export const usePauseQueue = (queue: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paused: boolean) =>
      post<BaseApiResponse>(`/admin/queues/${queue}/pause`, { paused }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEY });
    },
  });
};
