import { del } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useHardDeleteDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      del<BaseApiResponse>(`/documents/hard-delete/${documentId}`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
