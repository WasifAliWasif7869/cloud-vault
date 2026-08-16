import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import type { StripeWebhookEvent } from "../../../../lib/stripe/stripe.types.js";
import { resolveStripeEvent } from "../../../../lib/stripe/stripe.webhooks.js";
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
  {
    connection: {
      host: config.redisHost,
      port: config.redisPort,
    },
  },
);

syncSubscriptionWorker.on("completed", (job) => {
  console.info(`Stripe event ${job.data.event.type} processed`);
});

syncSubscriptionWorker.on("failed", (_job, error) => {
  console.error(error);
});
