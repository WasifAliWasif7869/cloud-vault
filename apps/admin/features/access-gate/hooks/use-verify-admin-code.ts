import { post } from "@/lib/axios";
import { ADMIN_SESSION_QUERY_KEY } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useVerifyAdminCode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) =>
      post<BaseApiResponse>("/admin/session/verify", { code }),
    onError: () => undefined,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ADMIN_SESSION_QUERY_KEY,
      });
    },
  });
};
