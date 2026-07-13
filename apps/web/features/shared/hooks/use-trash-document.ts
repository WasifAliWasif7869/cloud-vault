import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useTrashDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      del<BaseApiResponse>(`/documents/trash/${documentId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
