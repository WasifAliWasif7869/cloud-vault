import type { QueueOptions } from "bullmq";
import { config } from "../config/index.js";

export const defaultQueueConfig: QueueOptions = {
  connection: { host: config.redisHost, port: config.redisPort },
  defaultJobOptions: {
    removeOnComplete: { count: 10 },
    removeOnFail: { count: 10 },
  },
};
