import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { isSubscriptionRelatedEvent, verifyStripeEvent } from "../../../../lib/stripe/stripe.webhooks.js";
import { syncSubscriptionQueue } from "../../payments/queues/sync-subscription.js";

export const handleStripeWebhook = async (payload: Buffer, signature?: string) => {
  if (!signature) {
    throw AppError.badRequest("Missing stripe signature");
  }

  const [error, event] = await tryFn(() => verifyStripeEvent(payload, signature));
  if (error || !event) {
    console.error(error);
    throw AppError.badRequest("Invalid stripe webhook signature");
  }
  if (!isSubscriptionRelatedEvent(event)) return;

  await syncSubscriptionQueue.add("syncSubscription", { event }, { jobId: event.id });
};
