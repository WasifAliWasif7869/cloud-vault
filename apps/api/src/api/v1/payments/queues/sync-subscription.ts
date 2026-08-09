import { Queue } from "bullmq";
import type { StripeWebhookEvent } from "../../../../lib/stripe/stripe.types.js";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export const syncSubscriptionQueue = new Queue<{ event: StripeWebhookEvent }>("syncSubscription", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "exponential", delay: 2000 },
  },
});
