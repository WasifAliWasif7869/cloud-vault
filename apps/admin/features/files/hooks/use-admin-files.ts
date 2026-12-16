import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { useQuery } from "@tanstack/react-query";
import type { AdminFile, FailedFile } from "../lib/files";

interface FilesApiResponse<T> extends BaseApiResponse {
  files: T[];
}

export const FILES_QUERY_KEY = [...ADMIN_QUERY_KEY, "files"];

export const useFailedFiles = () => {
  return useQuery({
    queryKey: [...FILES_QUERY_KEY, "failed"],
    queryFn: async () => {
      const response =
        await get<FilesApiResponse<FailedFile>>("/admin/files/failed");
      return response.data.files;
    },
  });
};

export const useLargestFiles = () => {
  return useQuery({
    queryKey: [...FILES_QUERY_KEY, "largest"],
    queryFn: async () => {
      const response =
        await get<FilesApiResponse<AdminFile>>("/admin/files/largest");
      return response.data.files;
    },
  });
};
