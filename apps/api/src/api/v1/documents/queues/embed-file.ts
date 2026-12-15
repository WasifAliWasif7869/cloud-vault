import { Queue } from "bullmq";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export const embedFileQueue = new Queue<{ fileId: string }>("embedFile", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 3,
    backoff: { type: "exponential", delay: 10_000 },
  },
});
