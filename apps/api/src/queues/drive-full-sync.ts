import { Queue } from "bullmq";
import { defaultQueueConfig } from "./queue.config.js";

export const driveFullSycQueue = new Queue("driveFullSync", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "custom" },
  },
});
