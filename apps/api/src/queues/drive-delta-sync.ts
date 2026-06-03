import { Queue } from "bullmq";
import { defaultQueueConfig } from "./queue.config.js";

export const driveDeltaSyncQueue = new Queue<{ userId: string }>("driveDeltaSync", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "custom" },
  },
});
