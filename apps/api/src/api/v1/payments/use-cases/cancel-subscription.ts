import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import {
  cancelStripeSubscription,
  cancelStripeSubscriptionAtPeriodEnd,
} from "../../../../lib/stripe/stripe.subscriptions.js";
import type { ExpireOn } from "../payments.schema.js";
import { syncUserSubscription } from "../payments.shared.js";

export const cancelSubscription = async ({ user, expireOn }: { user: SessionType["user"]; expireOn: ExpireOn }) => {
  const subscriptionId = user.subscription?.subscriptionId;
  if (!subscriptionId) {
    throw AppError.badRequest("You do not have a subscription to cancel");
  }

  const [error, event] = await tryFn(() =>
    expireOn === "now" ? cancelStripeSubscription(subscriptionId) : cancelStripeSubscriptionAtPeriodEnd(subscriptionId),
  );
  if (error || !event) {
    console.error(error);
    throw AppError.internal("Unable to cancel the subscription");
  }

  const subscription = await syncUserSubscription(event);
  if (!subscription) {
    throw AppError.notFound("User not found");
  }

  return subscription;
};
