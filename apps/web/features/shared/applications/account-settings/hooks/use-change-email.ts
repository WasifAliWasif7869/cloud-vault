import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export interface ChangeEmailPayload {
  email: string;
  otp: string;
}

export const useChangeEmail = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ChangeEmailPayload) =>
      patch<BaseApiResponse, ChangeEmailPayload>("/profile/email", payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
