import { useMutation, useMutationState } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { post } from "@/lib/axios";
import { openOAuthPopup } from "@/lib/oauth-popup";
import { ROUTES } from "@/lib/routes";

interface LoginWithGoogleApiResponse {
  success: boolean;
  message: string;
  url: string;
}

const CONTINUE_WITH_GOOGLE_KEY = ["auth", "google", "login"];

export default function useContinueWithGoogle() {
  const router = useRouter();

  return useMutation({
    mutationKey: CONTINUE_WITH_GOOGLE_KEY,
    mutationFn: async () => {
      const { data } =
        await post<LoginWithGoogleApiResponse>("/auth/google/login");
      await openOAuthPopup({
        url: data.url,
        name: "google-sign-in",
        provider: "Google sign-in",
      });
    },
    onSuccess: () => {
      router.push(ROUTES.MY_FILES);
    },
  });
}

export function useIsContinueWithGooglePending() {
  const statuses = useMutationState({
    filters: { mutationKey: CONTINUE_WITH_GOOGLE_KEY },
    select: (mutation) => mutation.state.status,
  });

  return statuses.some(
    (status) => status === "pending" || status === "success",
  );
}
