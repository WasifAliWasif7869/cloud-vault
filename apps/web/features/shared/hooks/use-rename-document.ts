import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patch } from "@/lib/axios";

export type RenameDocumentPayload = {
  documentId: string;
  name: string;
};

export const useRenameDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ documentId, name }: RenameDocumentPayload) =>
      patch<BaseApiResponse>(`/documents/rename/${documentId}`, { name }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
