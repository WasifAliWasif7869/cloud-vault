import { get } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import type { SmartSearchResponse } from "../lib/smart-search";
import { useSmartSearchFilters } from "./use-smart-search-filters";

export const useSmartSearch = () => {
  const { query } = useSmartSearchFilters();

  return useQuery({
    queryKey: ["smart-search", query],
    queryFn: async ({ signal }) => {
      const response = await get<SmartSearchResponse>("/search", {
        params: { q: query },
        signal,
      });
      return response.data;
    },
    enabled: !!query,
    staleTime: 60_000,
  });
};
