import { post } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { BroadcastFormValues } from "../schemas/broadcast.schema";

interface BroadcastApiResponse extends BaseApiResponse {
  recipients: number;
}

export const useSendBroadcast = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: BroadcastFormValues) => {
      const response = await post<BroadcastApiResponse>(
        "/admin/broadcasts",
        payload,
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...ADMIN_QUERY_KEY, "audit-log"],
      });
    },
  });
};
