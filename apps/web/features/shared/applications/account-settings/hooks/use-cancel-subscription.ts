import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ExpireOn } from "../lib/plan-config";

export const useCancelSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expireOn: ExpireOn) =>
      post<BaseApiResponse, { expireOn: ExpireOn }>("/payments/cancel", {
        expireOn,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
