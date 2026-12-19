import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { resumeStripeSubscription } from "../../../../lib/stripe/stripe.subscriptions.js";
import { syncUserSubscription } from "../payments.shared.js";

export const resumeSubscription = async (user: AuthUserType) => {
  const subscriptionId = user.subscription?.subscriptionId;
  if (!subscriptionId) {
    throw AppError.badRequest("You do not have a subscription to resume");
  }
  if (!user.subscription?.cancelAtPeriodEnd) {
    throw AppError.badRequest("Your subscription is not scheduled for cancellation");
  }

  const [error, event] = await tryFn(() => resumeStripeSubscription(subscriptionId));
  if (error || !event) {
    logger.error({ err: error, subscriptionId }, "Failed to resume subscription");
    throw AppError.internal("Unable to resume the subscription");
  }

  const subscription = await syncUserSubscription(event);
  if (!subscription) {
    throw AppError.notFound("User not found");
  }

  return subscription;
};
