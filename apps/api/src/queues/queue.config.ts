import type { QueueOptions } from "bullmq";
import { config } from "../config/index.js";

export const defaultQueueConfig: QueueOptions = {
  connection: { url: config.redisUrl },
  defaultJobOptions: {
    removeOnComplete: { count: 10 },
    removeOnFail: { count: 10 },
  },
};
