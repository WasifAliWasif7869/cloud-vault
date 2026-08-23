import { Queue } from "bullmq";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export const driveFullSycQueue = new Queue<{ connectorId: string }>("driveFullSync", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "custom" },
  },
});
