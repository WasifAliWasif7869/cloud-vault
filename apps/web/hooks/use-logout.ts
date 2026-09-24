import { post } from "@/lib/axios";
import { clearDesktopSession } from "@/lib/desktop-session";
import { ROUTES } from "@/lib/routes";
import { useMutation } from "@tanstack/react-query";

export const useLogout = () => {
  return useMutation({
    mutationFn: () => {
      return post<BaseApiResponse>("/profile/logout");
    },
    onSuccess: async (data) => {
      if (data.status !== 200) return;
      await clearDesktopSession();
      window.location.assign(ROUTES.AUTH_SIGN_IN);
    },
  });
};
