import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const driveFullSycQueue = new Queue<{ connectorId: string }>(
  "driveFullSync",
  queueConfig({ attempts: 5, backoff: { type: "custom" } }),
);
