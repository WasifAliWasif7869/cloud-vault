import { post } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import { useRefreshUser } from "./use-refresh-user";
import { useUserId } from "./use-user-id";

export type UserAction = "suspend" | "unsuspend" | "sign-out" | "reset-usage";

export const useUserAction = <Payload = undefined>(action: UserAction) => {
  const userId = useUserId();
  const refreshUser = useRefreshUser();

  return useMutation({
    mutationFn: (payload: Payload) =>
      post<BaseApiResponse>(`/admin/users/${userId}/${action}`, payload),
    onSuccess: async () => {
      await refreshUser();
    },
  });
};
