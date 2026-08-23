import { Queue } from "bullmq";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export const driveDeltaSyncQueue = new Queue<{ connectorId: string }>("driveDeltaSync", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "custom" },
  },
});
