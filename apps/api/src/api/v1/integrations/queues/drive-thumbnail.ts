import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const driveThumbnailQueue = new Queue<{ connectorId: string }>(
  "driveThumbnail",
  queueConfig({ attempts: 5, backoff: { type: "custom" } }),
);
