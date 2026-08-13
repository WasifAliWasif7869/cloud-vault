import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useRevokeAllSessions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => del<BaseApiResponse>("/profile/sessions/all"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["profile", "sessions"],
      });
    },
  });
};
