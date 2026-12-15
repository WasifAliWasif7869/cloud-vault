import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useCompleteTour = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => patch<BaseApiResponse>("/profile/tour"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", "info"] });
    },
  });
};
