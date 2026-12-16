import { get } from "@/lib/axios";
import type { PlanLimits } from "@cloudvault/settings";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type DailyUsageKey =
  | "aiMessagesPerDay"
  | "imageGenerationsPerDay"
  | "smartSearchesPerDay"
  | "dictationsPerDay";

export interface Usage {
  limits: PlanLimits;
  today: Record<DailyUsageKey, number>;
  resetsAt: string;
}

export interface GetUsageApiResponse extends BaseApiResponse {
  usage: Usage;
}

export const USAGE_QUERY_KEY = ["profile", "usage"];

export const useGetUsage = () => {
  return useQuery({
    queryKey: USAGE_QUERY_KEY,
    queryFn: async () => {
      const response = await get<GetUsageApiResponse>("/profile/usage");
      return response.data;
    },
    placeholderData: keepPreviousData,
  });
};
