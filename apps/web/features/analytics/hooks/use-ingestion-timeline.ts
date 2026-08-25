import { get } from "@/lib/axios";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { TimelinePeriod } from "../lib/analytics";

export interface IngestionTimeline {
  period: TimelinePeriod;
  granularity: "day" | "month";
  timezone: string;
  points: {
    date: string;
    files: number;
    bytes: number;
    cumulativeBytes: number;
  }[];
}

export interface IngestionTimelineApiResponse extends BaseApiResponse {
  timeline: IngestionTimeline;
}

export const useIngestionTimeline = (period: TimelinePeriod) => {
  return useQuery({
    queryKey: ["analytics", "timeline", period],
    queryFn: async () => {
      const response = await get<IngestionTimelineApiResponse>(
        `/analytics/timeline?period=${period}`,
      );
      return response.data.timeline;
    },
    placeholderData: keepPreviousData,
  });
};
