import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { FileCategory } from "../lib/analytics";

export interface StorageBreakdown {
  byCategory: { category: FileCategory; bytes: number; files: number }[];
  byExtension: { extension: string; bytes: number; files: number }[];
  largestFiles: {
    documentId: string;
    name: string;
    size: number;
    mimeType: string;
    trashed?: boolean;
    createdAt: string;
  }[];
  dedup: { groups: number; savedBytes: number };
  trash: { files: number; bytes: number };
  media: { files: number; durationSeconds: number };
}

export interface StorageBreakdownApiResponse extends BaseApiResponse {
  storage: StorageBreakdown;
}

export const STORAGE_BREAKDOWN_QUERY_KEY = ["analytics", "storage"];

export const useStorageBreakdown = () => {
  return useQuery({
    queryKey: STORAGE_BREAKDOWN_QUERY_KEY,
    queryFn: async () => {
      const response =
        await get<StorageBreakdownApiResponse>("/analytics/storage");
      return response.data.storage;
    },
    placeholderData: keepPreviousData,
  });
};
