import { useMutation } from "@tanstack/react-query";
import { del } from "@/lib/axios";
import { useSessionLimit } from "@/stores/use-session-limit";

export const useCancelSignIn = () => {
  const closeSessionLimit = useSessionLimit((state) => state.close);

  return useMutation({
    mutationFn: () => {
      return del<BaseApiResponse>("/auth/sign-in");
    },
    onSettled: () => {
      closeSessionLimit();
    },
  });
};
