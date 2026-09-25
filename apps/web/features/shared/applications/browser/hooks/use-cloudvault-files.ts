import type { DocumentsListResponse } from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useCloudVaultFiles = (parentId: string | null) => {
  const params = { source: "uploaded", parentId: parentId ?? undefined };

  return useQuery({
    queryKey: ["documents-list", "browser-picker", params],
    queryFn: async () =>
      (await get<DocumentsListResponse>("/documents/list", { params })).data,
    placeholderData: keepPreviousData,
  });
};
