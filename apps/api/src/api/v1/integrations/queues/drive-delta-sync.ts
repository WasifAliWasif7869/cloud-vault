import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const driveDeltaSyncQueue = new Queue<{ connectorId: string }>(
  "driveDeltaSync",
  queueConfig({ attempts: 5, backoff: { type: "custom" } }),
);
