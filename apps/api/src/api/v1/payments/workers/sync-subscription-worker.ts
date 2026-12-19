import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import type { StripeWebhookEvent } from "../../../../lib/stripe/stripe.types.js";
import { resolveStripeEvent } from "../../../../lib/stripe/stripe.webhooks.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { syncUserSubscription } from "../payments.shared.js";

const syncSubscriptionWorker = new Worker<{ event: StripeWebhookEvent }>(
  "syncSubscription",
  async (job) => {
    const subscriptionEvent = await resolveStripeEvent(job.data.event);
    if (!subscriptionEvent) return;

    await syncUserSubscription(subscriptionEvent, {
      eventId: job.data.event.id,
      eventType: job.data.event.type,
    });
  },
  workerConfig(),
);

syncSubscriptionWorker.on("completed", (job) => {
  logger.info({ jobId: job.id, eventType: job.data.event.type }, "Stripe event processed");
});

syncSubscriptionWorker.on("failed", (job, error) => {
  logger.error({ err: error, jobId: job?.id }, "Stripe event sync failed");
});
