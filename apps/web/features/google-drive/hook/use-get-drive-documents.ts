import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { DocumentsListResponse } from "@/features/shared/types/documents";

export const useGetDriveFiles = () => {
  return useQuery({
    queryKey: ["documents", "drive"],
    queryFn: () => get<DocumentsListResponse>("/documents?source=drive"),
  });
};
