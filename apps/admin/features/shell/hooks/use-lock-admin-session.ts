import type { AdminSession } from "@/hooks/use-admin-session";
import { post } from "@/lib/axios";
import { ADMIN_QUERY_KEY, ADMIN_SESSION_QUERY_KEY } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useLockAdminSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => post<BaseApiResponse>("/admin/session/lock"),
    onSuccess: async () => {
      queryClient.setQueryData<AdminSession>(
        ADMIN_SESSION_QUERY_KEY,
        (session) => (session ? { ...session, verified: false } : session),
      );
      queryClient.removeQueries({ queryKey: ADMIN_QUERY_KEY });
      await queryClient.invalidateQueries({
        queryKey: ADMIN_SESSION_QUERY_KEY,
      });
    },
  });
};
