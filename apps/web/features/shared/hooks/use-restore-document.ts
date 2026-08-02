import { patch } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useRestoreDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      patch<BaseApiResponse>(`/documents/restore/${documentId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
