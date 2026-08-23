import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDocumentTarget } from "./use-document-target";

type CreateFolderPayload = {
  name: string;
  parentId: string | undefined;
  source: string;
  connectorId?: string;
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const { parentId, source, connectorId } = useDocumentTarget();

  return useMutation({
    mutationFn: (name: string) =>
      post<BaseApiResponse, CreateFolderPayload>("/documents/create-folder", {
        name,
        parentId,
        source,
        ...(connectorId ? { connectorId } : {}),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
