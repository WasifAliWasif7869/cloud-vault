import type { PaginatedResponse } from "@/features/shared/types/admin";

export interface QueueJob {
  id: string;
  name: string;
  data: unknown;
  attemptsMade: number;
  failedReason: string | null;
  timestamp: number;
  processedOn: number | null;
  finishedOn: number | null;
  delay: number;
}

export interface QueueJobsApiResponse extends PaginatedResponse {
  jobs: QueueJob[];
}

export const JOBS_PAGE_SIZE = 20;
