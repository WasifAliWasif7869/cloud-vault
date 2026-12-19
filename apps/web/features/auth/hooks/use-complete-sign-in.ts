import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { useSessionLimit } from "@/stores/use-session-limit";
import type { SessionLimitFormValues } from "../schemas/session-limit.schema";

export const useCompleteSignIn = () => {
  const router = useRouter();
  const closeSessionLimit = useSessionLimit((state) => state.close);

  return useMutation({
    mutationFn: (values: SessionLimitFormValues) => {
      return post<BaseApiResponse, SessionLimitFormValues>(
        "/auth/sign-in/complete",
        values,
      );
    },
    onSuccess: () => {
      closeSessionLimit();
      router.push(ROUTES.MY_FILES);
    },
  });
};
