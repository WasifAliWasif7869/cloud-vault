import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ChangePasswordFormValues } from "../schemas/change-password.schema";

export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
      signOutOtherDevices,
    }: ChangePasswordFormValues) =>
      patch<BaseApiResponse>("/profile/password", {
        currentPassword,
        newPassword,
        signOutOtherDevices,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["profile", "sessions"],
      });
    },
  });
};
