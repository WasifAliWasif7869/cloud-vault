import type { UserLimitOverrides } from "@cloudvault/settings";
import { patch } from "@/lib/axios";
import type { UserRole } from "@/features/shared/types/admin";
import { useMutation } from "@tanstack/react-query";
import { useRefreshUser } from "./use-refresh-user";
import { useUserId } from "./use-user-id";

export interface UpdateUserPayload {
  role?: UserRole;
  limitOverrides?: UserLimitOverrides;
}

export const useUpdateUser = () => {
  const userId = useUserId();
  const refreshUser = useRefreshUser();

  return useMutation({
    mutationFn: (payload: UpdateUserPayload) =>
      patch<BaseApiResponse>(`/admin/users/${userId}`, payload),
    onSuccess: async () => {
      await refreshUser();
    },
  });
};
