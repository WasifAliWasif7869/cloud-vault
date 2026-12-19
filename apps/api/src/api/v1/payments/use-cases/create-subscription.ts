import type Stripe from "stripe";
import { getPurchasablePlan, type PaidPlanKey } from "../../../../config/plans.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { createStripeCustomer } from "../../../../lib/stripe/stripe.customers.js";
import { toSubscriptionEvent } from "../../../../lib/stripe/stripe.shared.js";
import {
  cancelStripeSubscription,
  changeStripeSubscriptionPrice,
  createStripeSubscription,
  payStripeSubscriptionInvoice,
  resolveSubscriptionPayment,
  retrieveStripeSubscription,
} from "../../../../lib/stripe/stripe.subscriptions.js";
import type { SubscriptionPayment } from "../../../../lib/stripe/stripe.types.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import { syncUserSubscription } from "../payments.shared.js";

const REUSABLE_SUBSCRIPTION_STATUSES = ["incomplete", "active", "past_due"];
const SETTLED_INVOICE_STATUSES = ["paid", "void"];

const isUnpaid = (payment: SubscriptionPayment) =>
  payment.amountDue > 0 && !SETTLED_INVOICE_STATUSES.includes(payment.invoiceStatus ?? "");

export const createSubscription = async ({ user, plan }: { user: AuthUserType; plan: PaidPlanKey }) => {
  const selectedPlan = getPurchasablePlan(plan);
  const metadata = {
    userId: user._id.toString(),
    planKey: plan,
    planId: selectedPlan.id,
  };
  let customerId = user.subscription?.customerId;

  if (!customerId) {
    const [customerError, customer] = await tryFn(() =>
      createStripeCustomer({
        email: user.email,
        name: user.name,
        userId: user._id.toString(),
      }),
    );
    if (customerError || !customer) {
      logger.error({ err: customerError }, "Failed to create Stripe customer");
      throw AppError.internal("Unable to create the payment customer");
    }
    customerId = customer.id;
    await UserModel.updateOne({ _id: user._id }, { $set: { "subscription.customerId": customerId } });
    await invalidateCachedUser(user._id.toString());
  }

  const existingSubscriptionId = user.subscription?.subscriptionId;
  let subscription: Stripe.Subscription | null = null;
  let isPlanChange = false;

  if (existingSubscriptionId) {
    const [retrieveError, existingSubscription] = await tryFn(() => retrieveStripeSubscription(existingSubscriptionId));
    if (retrieveError) logger.error({ err: retrieveError }, "Failed to retrieve existing subscription");

    if (existingSubscription && REUSABLE_SUBSCRIPTION_STATUSES.includes(existingSubscription.status)) {
      const isSamePlan = existingSubscription.items.data[0]?.price.id === selectedPlan.priceId;
      const isAlreadyPaid = existingSubscription.status === "active";

      if (isSamePlan && isAlreadyPaid) {
        throw AppError.badRequest(`You are already subscribed to the ${selectedPlan.name} plan`);
      }

      if (isSamePlan) {
        subscription = existingSubscription;
      } else if (isAlreadyPaid) {
        const [changeError, changedSubscription] = await tryFn(() =>
          changeStripeSubscriptionPrice({
            subscription: existingSubscription,
            priceId: selectedPlan.priceId,
            metadata,
          }),
        );
        if (changeError || !changedSubscription) {
          logger.error({ err: changeError }, "Failed to change subscription plan");
          throw AppError.internal("Unable to change your subscription plan");
        }
        subscription = changedSubscription;
        isPlanChange = true;
      } else {
        const [cancelError] = await tryFn(() => cancelStripeSubscription(existingSubscription.id));
        if (cancelError) logger.error({ err: cancelError }, "Failed to cancel previous subscription");
      }
    }
  }

  if (!subscription) {
    const [error, createdSubscription] = await tryFn(() =>
      createStripeSubscription({
        customerId,
        priceId: selectedPlan.priceId,
        metadata,
      }),
    );
    if (error || !createdSubscription) {
      logger.error({ err: error }, "Failed to create subscription");
      throw AppError.internal("Unable to start the subscription");
    }
    subscription = createdSubscription;
  }

  let [paymentError, payment] = await tryFn(() => resolveSubscriptionPayment(subscription!));
  if (paymentError || !payment) {
    logger.error({ err: paymentError }, "Failed to resolve subscription payment");
    throw AppError.internal("Unable to start the subscription");
  }

  if (isUnpaid(payment)) {
    subscription = await payStripeSubscriptionInvoice(subscription);

    const [chargedPaymentError, chargedPayment] = await tryFn(() => resolveSubscriptionPayment(subscription!));
    if (chargedPaymentError) logger.error({ err: chargedPaymentError }, "Failed to resolve charged payment");
    if (chargedPayment) payment = chargedPayment;
  }

  const requiresPayment = isUnpaid(payment);
  if (requiresPayment && !payment.clientSecret) {
    throw AppError.internal(
      isPlanChange ? "Unable to change your subscription plan" : "Unable to start the subscription",
    );
  }

  const updatedSubscription = await syncUserSubscription(await toSubscriptionEvent(subscription, false));
  if (!updatedSubscription) {
    throw AppError.notFound("User not found");
  }

  return {
    subscription: updatedSubscription,
    clientSecret: payment.clientSecret,
    requiresPayment,
    amountDue: payment.amountDue,
    invoiceStatus: payment.invoiceStatus,
    subscriptionId: subscription.id,
    customerId,
    status: subscription.status,
    plan: selectedPlan,
  };
};
