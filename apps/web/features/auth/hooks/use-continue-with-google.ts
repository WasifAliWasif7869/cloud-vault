import { useMutation, useMutationState } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { post } from "@/lib/axios";
import {
  OAUTH_CALLBACK_SESSION_LIMIT,
  openOAuthPopup,
} from "@/lib/oauth-popup";
import { ROUTES } from "@/lib/routes";
import { useSessionLimit } from "@/stores/use-session-limit";

interface LoginWithGoogleApiResponse {
  success: boolean;
  message: string;
  url: string;
}

const CONTINUE_WITH_GOOGLE_KEY = ["auth", "google", "login"];

export default function useContinueWithGoogle() {
  const router = useRouter();
  const openSessionLimit = useSessionLimit((state) => state.open);

  return useMutation({
    mutationKey: CONTINUE_WITH_GOOGLE_KEY,
    mutationFn: async () => {
      const { data } =
        await post<LoginWithGoogleApiResponse>("/auth/google/login");
      return await openOAuthPopup({
        url: data.url,
        name: "google-sign-in",
        provider: "Google sign-in",
      });
    },
    onSuccess: (result) => {
      if (result === OAUTH_CALLBACK_SESSION_LIMIT) {
        openSessionLimit();
        return;
      }
      router.push(ROUTES.MY_FILES);
    },
  });
}

export function useIsContinueWithGooglePending() {
  const statuses = useMutationState({
    filters: { mutationKey: CONTINUE_WITH_GOOGLE_KEY },
    select: (mutation) => mutation.state,
  });

  return statuses.some(
    ({ status, data }) =>
      status === "pending" ||
      (status === "success" && data !== OAUTH_CALLBACK_SESSION_LIMIT),
  );
}
