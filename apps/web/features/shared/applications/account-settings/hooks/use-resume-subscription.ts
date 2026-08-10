import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useResumeSubscription = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => post<BaseApiResponse>("/payments/resume"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
