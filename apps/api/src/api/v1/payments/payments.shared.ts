import type Stripe from "stripe";
import { getPlanDefaults, getPlanKeyByPriceId } from "../../../config/plans.js";
import UserModel, { type UserSubscriptionType } from "../../../db/models/user.model.js";
import { tryFn } from "../../../lib/global-functions.js";
import { logger } from "../../../lib/logger.js";
import { checkStorageAlert } from "../../../lib/notifications/storage-alert.js";
import { detachCustomerPaymentMethods } from "../../../lib/stripe/stripe.customers.js";
import type { StripeSubscriptionEvent } from "../../../lib/stripe/stripe.types.js";
import { invalidateCachedUser } from "../../../redis/user-cache.js";
import { emitSubscriptionUpdated } from "../../../types/socket.js";
import { notifySubscriptionChange } from "./subscription-emails.js";

const ACTIVE_STATUSES = ["active", "trialing"];
export const CANCELED_STATUSES = ["canceled", "incomplete_expired", "unpaid"];

export const syncUserSubscription = async (
  event: StripeSubscriptionEvent,
  webhook?: { eventId: string; eventType: Stripe.Event.Type },
) => {
  const user = await UserModel.findOne({
    "subscription.customerId": event.customerId,
  })
    .select("name email subscription")
    .lean();
  if (!user) return null;

  const isCancelEvent = event.isDeleted || CANCELED_STATUSES.includes(event.status);
  const activeSubscriptionId = user.subscription.subscriptionId;
  const isForOldSubscription = Boolean(activeSubscriptionId && activeSubscriptionId !== event.subscriptionId);
  if (isCancelEvent && isForOldSubscription) return null;

  const { used, customerId } = user.subscription;
  const planKey = event.priceId ? getPlanKeyByPriceId(event.priceId) : null;
  const isPlanActive = Boolean(planKey && ACTIVE_STATUSES.includes(event.status));

  const changes: Partial<UserSubscriptionType> = isCancelEvent
    ? { ...getPlanDefaults("FREE"), used, customerId }
    : {
        ...(planKey && isPlanActive ? { ...getPlanDefaults(planKey), used, customerId } : {}),
        card: event.card ?? user.subscription.card,
        subscriptionId: event.subscriptionId,
        status: event.status,
        cancelAtPeriodEnd: event.cancelAtPeriodEnd,
        currentPeriodEnd: event.currentPeriodEnd,
      };

  const updatedSubscription = { ...user.subscription, ...changes };
  const userId = user._id.toString();

  await UserModel.updateOne(
    { _id: user._id },
    {
      $set: Object.fromEntries(Object.entries(changes).map(([field, value]) => [`subscription.${field}`, value])),
    },
  );

  await invalidateCachedUser(userId);

  if (event.isDeleted) {
    const [detachError] = await tryFn(() => detachCustomerPaymentMethods(event.customerId));
    if (detachError)
      logger.error({ err: detachError, customerId: event.customerId }, "Failed to detach payment methods");
  }

  emitSubscriptionUpdated(userId, updatedSubscription);

  await notifySubscriptionChange({
    recipient: { userId, name: user.name, email: user.email },
    previous: user.subscription,
    updated: updatedSubscription,
    event,
    webhook,
  });

  if (updatedSubscription.totalStorageBytes !== user.subscription.totalStorageBytes) {
    await checkStorageAlert(userId);
  }

  return updatedSubscription;
};
