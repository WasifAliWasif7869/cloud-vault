import { post } from "@/lib/axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDocumentTarget } from "./use-document-target";

type CreateFolderPayload = {
  name: string;
  parentId: string | undefined;
  source: string;
  connectorId?: string;
};

interface CreateFolderApiResponse extends BaseApiResponse {
  folder: { documentId: string; name: string };
}

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const { source, connectorId } = useDocumentTarget();

  return useMutation({
    mutationFn: async ({
      name,
      parentId,
    }: {
      name: string;
      parentId: string | null;
    }) =>
      (
        await post<CreateFolderApiResponse, CreateFolderPayload>(
          "/documents/create-folder",
          {
            name,
            parentId: parentId ?? undefined,
            source,
            ...(connectorId ? { connectorId } : {}),
          },
        )
      ).data.folder,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
