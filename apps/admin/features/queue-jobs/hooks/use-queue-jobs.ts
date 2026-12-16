import { get } from "@/lib/axios";
import { ADMIN_QUERY_KEY } from "@/lib/query-keys";
import { usePageParam } from "@/hooks/use-page-param";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { JOBS_PAGE_SIZE, type QueueJobsApiResponse } from "../lib/jobs";
import { useJobState } from "./use-job-state";
import { useQueueName } from "./use-queue-name";

export const useQueueJobs = () => {
  const queue = useQueueName();
  const state = useJobState();
  const { page } = usePageParam();
  const params = { state, page, pageSize: JOBS_PAGE_SIZE };

  return useQuery({
    queryKey: [...ADMIN_QUERY_KEY, "queues", queue, "jobs", params],
    queryFn: async () => {
      const response = await get<QueueJobsApiResponse>(
        `/admin/queues/${queue}/jobs`,
        { params },
      );
      return response.data;
    },
    placeholderData: keepPreviousData,
    refetchInterval: state === "active" || state === "waiting" ? 5_000 : false,
  });
};
