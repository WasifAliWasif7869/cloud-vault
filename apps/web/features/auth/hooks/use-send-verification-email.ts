import { useMutation } from "@tanstack/react-query";
import { post } from "@/lib/axios";

export interface SendVerificationEmailPayload {
  email: string;
}

export const useSendVerificationEmail = () => {
  return useMutation({
    mutationFn: (payload: SendVerificationEmailPayload) => {
      return post<BaseApiResponse, SendVerificationEmailPayload>(
        "/auth/verify-email",
        payload,
      );
    },
  });
};
