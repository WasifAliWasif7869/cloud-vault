import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface AnalyticsSummary {
  totals: { files: number; folders: number; trashedFiles: number };
  quota: {
    used: number;
    total: number;
    available: number;
    percentUsed: number;
    daysUntilFull: number | null;
  };
  deltas: {
    windowDays: number;
    files: { current: number; previous: number; changePercent: number };
    bytes: { current: number; previous: number; changePercent: number };
  };
}

export interface AnalyticsSummaryApiResponse extends BaseApiResponse {
  summary: AnalyticsSummary;
}

export const ANALYTICS_SUMMARY_QUERY_KEY = ["analytics", "summary"];

export const useAnalyticsSummary = () => {
  return useQuery({
    queryKey: ANALYTICS_SUMMARY_QUERY_KEY,
    queryFn: async () => {
      const response =
        await get<AnalyticsSummaryApiResponse>("/analytics/summary");
      return response.data.summary;
    },
    placeholderData: keepPreviousData,
  });
};
