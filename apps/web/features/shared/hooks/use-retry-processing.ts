import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useRetryProcessing = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      post<BaseApiResponse>(`/documents/retry-processing/${documentId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
