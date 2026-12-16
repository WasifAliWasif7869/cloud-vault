import { del } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { userDetailQueryKey } from "./use-user-detail";
import { useUserId } from "./use-user-id";

export const useDeleteUser = () => {
  const userId = useUserId();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => del<BaseApiResponse>(`/admin/users/${userId}`),
    onSuccess: async () => {
      router.replace("/users");
      queryClient.removeQueries({ queryKey: userDetailQueryKey(userId) });
      await queryClient.invalidateQueries({
        queryKey: [...ADMIN_QUERY_KEY, "users"],
      });
    },
  });
};
