import { useDocumentFilters } from "@/features/my-files/hooks/use-documents-filters";
import { useGetGoogleDriveStatus } from "@/hooks/use-get-google-drive-status";
import { useGetProfile } from "@/hooks/use-get-profile";
import { post } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

export type CreateFolderPayload = {
  name: string;
  parentId: string | undefined;
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  const { data: driveStatus } = useGetGoogleDriveStatus();
  const { data: profile } = useGetProfile();

  const rootParentId = pathname.startsWith(ROUTES.GOOGLE_DRIVE)
    ? (driveStatus?.data.driveId ?? undefined)
    : profile?.user.parentDirectoryId;

  return useMutation({
    mutationFn: (name: string) =>
      post<BaseApiResponse, CreateFolderPayload>("/documents/create-folder", {
        name,
        parentId: filters.parentId || rootParentId,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["documents-list"] });
    },
  });
};
