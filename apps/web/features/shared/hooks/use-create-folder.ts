import { useMutation, useQueryClient } from "@tanstack/react-query";
import { post } from "@/lib/axios";
import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";

export type CreateFolderPayload = {
  name: string;
  parentId?: string;
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const { filters } = useDocumentFilters();

  return useMutation({
    mutationFn: (name: string) =>
      post<BaseApiResponse, CreateFolderPayload>("/documents/create-folder", {
        name,
        parentId: filters.parentId || undefined,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
