import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useRevokeSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) =>
      del<BaseApiResponse>(`/profile/sessions/${sessionId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["profile", "sessions"],
      });
    },
  });
};
