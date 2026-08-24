import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface StorageUsage {
  used: number;
  total: number;
  available: number;
}

export interface GetStorageUsageApiResponse extends BaseApiResponse {
  storage: StorageUsage;
}

export const STORAGE_USAGE_QUERY_KEY = ["profile", "storage"];

export const useGetStorageUsage = () => {
  return useQuery({
    queryKey: STORAGE_USAGE_QUERY_KEY,
    queryFn: async () => {
      const response =
        await get<GetStorageUsageApiResponse>("/profile/storage");
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
