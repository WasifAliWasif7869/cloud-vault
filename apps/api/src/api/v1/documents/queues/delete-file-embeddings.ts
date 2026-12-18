import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const deleteFileEmbeddingsQueue = new Queue<{ fileId: string }>(
  "deleteFileEmbeddings",
  queueConfig({ attempts: 3, backoff: { type: "exponential", delay: 10_000 } }),
);
