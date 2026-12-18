import { Queue } from "bullmq";
import { queueConfig } from "../../../../queues/queue.config.js";

export const driveWebhookRenewalQueue = new Queue(
  "driveWebhookRenewal",
  queueConfig({ attempts: 3, backoff: { type: "exponential", delay: 60_000 } }),
);
