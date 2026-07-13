import { DocumentsListResponse } from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDocumentFilters } from "./use-documents-filters";

export const useGetDocuments = () => {
  const { filters } = useDocumentFilters();
  return useQuery({
    queryKey: ["documents-list", filters],
    queryFn: () => {
      return get<DocumentsListResponse>(`/documents/list`, {
        params: {
          source: filters.source,
          search: filters.search,
          parentId: filters.parentId ? filters.parentId : undefined,
        },
      });
    },
    placeholderData: keepPreviousData,
  });
};
