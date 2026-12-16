import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useQueryClient } from "@tanstack/react-query";

export const useRefreshUser = () => {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: [...ADMIN_QUERY_KEY, "users"] }),
      queryClient.invalidateQueries({
        queryKey: [...ADMIN_QUERY_KEY, "audit-log"],
      }),
    ]);
  };
};
