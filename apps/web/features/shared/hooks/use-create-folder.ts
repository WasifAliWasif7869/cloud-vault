import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

type CreateFolderPayload = {
  name: string;
  parentId: string | undefined;
  source: string;
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { filters } = useDocumentFilters();

  const source = pathname.startsWith(ROUTES.GOOGLE_DRIVE)
    ? "drive"
    : filters.source === "all"
      ? "uploaded"
      : filters.source;

  return useMutation({
    mutationFn: (name: string) =>
      post<BaseApiResponse, CreateFolderPayload>("/documents/create-folder", {
        name,
        parentId: filters.parentId,
        source,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
