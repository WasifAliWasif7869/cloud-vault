import { DocumentsListResponse } from "@/features/shared/types/documents";
import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDocumentFilters } from "./use-documents-filters";
import { useDocumentsSection } from "./use-documents-section";

export const useGetDocuments = () => {
  const { isDrive, isTrashed, isRecent } = useDocumentsSection();
  const { filters } = useDocumentFilters();
  const source = isDrive ? "drive" : filters.source;
  const params = {
    source,
    search: filters.search,
    parentId: filters.parentId ? filters.parentId : undefined,
    trashed: isTrashed ? true : undefined,
    recent: isRecent ? true : undefined,
    connectorId:
      source === "drive" && !filters.parentId && filters.connectorId
        ? filters.connectorId
        : undefined,
  };

  return useQuery({
    queryKey: ["documents-list", params],
    queryFn: () => {
      return get<DocumentsListResponse>(`/documents/list`, { params });
    },
    placeholderData: keepPreviousData,
  });
};
