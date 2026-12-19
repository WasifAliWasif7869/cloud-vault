import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";

export const useResendSignInCode = () => {
  return useMutation({
    mutationFn: () => {
      return post<BaseApiResponse>("/auth/sign-in/resend");
    },
  });
};
