import { useMutation, useQueryClient } from "@tanstack/react-query";
import { post } from "@/lib/axios";

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export const useVerifyEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: VerifyEmailPayload) => {
      return post<BaseApiResponse, VerifyEmailPayload>(
        "/profile/email/verify",
        payload,
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
