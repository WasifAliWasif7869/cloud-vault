import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const embedFileQueue = new Queue<{ fileId: string }>(
  "embedFile",
  queueConfig({ attempts: 3, backoff: { type: "exponential", delay: 10_000 } }),
);
