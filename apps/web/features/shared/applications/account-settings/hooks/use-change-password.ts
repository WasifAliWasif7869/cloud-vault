import { patch } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";
import type { ChangePasswordFormValues } from "../schemas/change-password.schema";

export const useChangePassword = () => {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: ChangePasswordFormValues) =>
      patch<BaseApiResponse>("/profile/password", {
        currentPassword,
        newPassword,
      }),
  });
};
