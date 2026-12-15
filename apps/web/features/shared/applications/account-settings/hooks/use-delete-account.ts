import { post } from "@/lib/axios";
import { clearDesktopSession } from "@/lib/desktop-session";
import { ROUTES } from "@/lib/routes";
import { useMutation } from "@tanstack/react-query";
import type { DeleteAccountFormValues } from "../schemas/delete-account.schema";

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: ({ password, confirmation }: DeleteAccountFormValues) =>
      post<BaseApiResponse>("/profile/delete-account", {
        confirmation,
        password: password || undefined,
      }),
    onSuccess: async () => {
      await clearDesktopSession();
      window.location.assign(ROUTES.AUTH_SIGN_IN);
    },
  });
};
