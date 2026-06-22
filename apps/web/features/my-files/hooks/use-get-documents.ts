import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { parseAsString, useQueryState } from "nuqs";
import { DocumentsListResponse } from "@/features/shared/types/documents";

export const useGetDocuments = () => {
  const [tab] = useQueryState("tab", parseAsString.withDefault("all"));
  return useQuery({
    queryKey: ["documents-list", tab],
    queryFn: () => {
      return get<DocumentsListResponse>(`/documents`, {
        params: { source: tab },
      });
    },
  });
};
