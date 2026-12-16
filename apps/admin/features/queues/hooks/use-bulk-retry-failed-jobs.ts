import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { countSettled } from "../lib/queues";
import { QUEUES_QUERY_KEY } from "./use-queues";

export const useBulkRetryFailedJobs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (names: string[]) =>
      countSettled(
        await Promise.allSettled(
          names.map((name) =>
            post<BaseApiResponse>(`/admin/queues/${name}/retry-failed`),
          ),
        ),
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUEUES_QUERY_KEY });
    },
  });
};
