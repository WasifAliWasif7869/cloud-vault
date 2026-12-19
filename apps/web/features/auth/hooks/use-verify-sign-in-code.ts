import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { useSessionLimit } from "@/stores/use-session-limit";

interface VerifySignInCodeApiResponse extends BaseApiResponse {
  status: "signed-in" | "session-limit";
}

export const useVerifySignInCode = () => {
  const router = useRouter();
  const openSessionLimit = useSessionLimit((state) => state.open);

  return useMutation({
    mutationFn: (code: string) => {
      return post<VerifySignInCodeApiResponse, { code: string }>(
        "/auth/sign-in/verify",
        { code },
      );
    },
    onSuccess: ({ data }) => {
      if (data.status === "session-limit") {
        openSessionLimit();
        return;
      }
      router.push(ROUTES.MY_FILES);
    },
  });
};
