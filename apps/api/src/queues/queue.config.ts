import type { DefaultJobOptions, QueueEventsOptions, QueueOptions, WorkerOptions } from "bullmq";
import { COMPLETED_JOBS_RETENTION, FAILED_JOBS_RETENTION } from "../config/constants.js";
import { config } from "../config/index.js";

const connection = { url: config.redisUrl };

type JobOptions = Omit<DefaultJobOptions, "removeOnComplete" | "removeOnFail">;
type WorkerConfig = Omit<WorkerOptions, "connection" | "removeOnComplete" | "removeOnFail">;

export const queueConfig = (jobOptions: JobOptions = {}): QueueOptions => ({
  connection,
  defaultJobOptions: {
    ...jobOptions,
    removeOnComplete: COMPLETED_JOBS_RETENTION,
    removeOnFail: FAILED_JOBS_RETENTION,
  },
});

export const workerConfig = (options: WorkerConfig = {}): WorkerOptions => ({
  ...options,
  connection,
  removeOnComplete: COMPLETED_JOBS_RETENTION,
  removeOnFail: FAILED_JOBS_RETENTION,
});

export const queueEventsConfig = (): QueueEventsOptions => ({ connection });
