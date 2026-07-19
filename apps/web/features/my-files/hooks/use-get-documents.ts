import { DocumentsListResponse } from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { ROUTES } from "@/lib/routes";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useDocumentFilters } from "./use-documents-filters";

export const useGetDocuments = () => {
  const pathname = usePathname();
  const { filters } = useDocumentFilters();
  const params = {
    source: pathname.startsWith(ROUTES.GOOGLE_DRIVE)
      ? "drive"
      : filters.source,
    search: filters.search,
    parentId: filters.parentId ? filters.parentId : undefined,
    trashed: pathname.startsWith(ROUTES.TRASHED) ? true : undefined,
  };

  return useQuery({
    queryKey: ["documents-list", params],
    queryFn: () => {
      return get<DocumentsListResponse>(`/documents/list`, { params });
    },
    placeholderData: keepPreviousData,
  });
};
