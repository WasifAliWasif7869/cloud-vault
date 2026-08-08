import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import type { StripeWebhookEvent } from "../../../../lib/stripe.js";
import { processStripeEvent } from "../use-cases/process-stripe-event.js";

const syncSubscriptionWorker = new Worker<{ event: StripeWebhookEvent }>(
  "syncSubscription",
  async (job) => {
    await processStripeEvent(job.data.event);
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
