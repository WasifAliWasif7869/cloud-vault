import { Queue } from "bullmq";
import type { StripeWebhookEvent } from "../../../../lib/stripe/stripe.types.js";
import { queueConfig } from "../../../../queues/queue.config.js";

export const syncSubscriptionQueue = new Queue<{ event: StripeWebhookEvent }>(
  "syncSubscription",
  queueConfig({ attempts: 5, backoff: { type: "exponential", delay: 2000 } }),
);
