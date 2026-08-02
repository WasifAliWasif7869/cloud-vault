import { DocumentsListResponse } from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

export const useGetDocuments = () => {
  const { isDrive, isTrashed } = useDocumentsSection();
  const { filters } = useDocumentFilters();
  const params = {
    source: isDrive ? "drive" : filters.source,
    search: filters.search,
    parentId: filters.parentId ? filters.parentId : undefined,
    trashed: isTrashed ? true : undefined,
  };

  return useQuery({
    queryKey: ["documents-list", params],
    queryFn: () => {
      return get<DocumentsListResponse>(`/documents/list`, { params });
    },
    placeholderData: keepPreviousData,
  });
};
