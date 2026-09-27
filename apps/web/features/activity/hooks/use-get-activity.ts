import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ActivityAction, ActivityCategory } from "../lib/activity";
import { useActivityFilters } from "./use-activity-filters";

export interface ActivityItem {
  id: string;
  action: ActivityAction;
  category: ActivityCategory;
  target: {
    id: string | null;
    name: string;
    type: string | null;
    mimeType: string | null;
    source: string | null;
  } | null;
  location: { id: string; name: string | null }[];
  metadata: Record<string, string | number | boolean | null>;
  context: {
    ip: string | null;
    browser: string | null;
    os: string | null;
    deviceType: string | null;
  };
  createdAt: string;
}

export interface GetActivityApiResponse extends BaseApiResponse {
  activities: ActivityItem[];
  nextCursor: string | null;
}

export const ACTIVITY_QUERY_KEY = ["activity"];

export const useGetActivity = () => {
  const { filters } = useActivityFilters();
  const params = {
    category: filters.category === "all" ? undefined : filters.category,
    search: filters.search || undefined,
  };

  return useQuery({
    queryKey: [...ACTIVITY_QUERY_KEY, params],
    queryFn: async () => {
      const response = await get<GetActivityApiResponse>("/activity", {
        params,
      });
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
