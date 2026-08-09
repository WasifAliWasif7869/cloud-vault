import { type PaidPlanKey, PLANS } from "../../../../config/plans.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { createStripeCustomer } from "../../../../lib/stripe/stripe.customers.js";
import { toSubscriptionEvent } from "../../../../lib/stripe/stripe.shared.js";
import {
  cancelStripeSubscription,
  changeStripeSubscriptionPrice,
  createStripeSubscription,
  resolveSubscriptionPayment,
  retrieveStripeSubscription,
} from "../../../../lib/stripe/stripe.subscriptions.js";
import { syncUserSubscription } from "../payments.shared.js";

const REUSABLE_SUBSCRIPTION_STATUSES = ["incomplete", "active", "past_due"];

export const createSubscription = async ({ user, plan }: { user: SessionType["user"]; plan: PaidPlanKey }) => {
  const selectedPlan = PLANS[plan];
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
      console.error(customerError);
      throw AppError.internal("Unable to create the payment customer");
    }
    customerId = customer.id;
    await UserModel.updateOne({ _id: user._id }, { $set: { "subscription.customerId": customerId } });
  }

  const existingSubscriptionId = user.subscription?.subscriptionId;
  let subscription = null;

  if (existingSubscriptionId) {
    const [retrieveError, existingSubscription] = await tryFn(() => retrieveStripeSubscription(existingSubscriptionId));
    if (retrieveError) console.error(retrieveError);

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
          console.error(changeError);
          throw AppError.internal("Unable to change your subscription plan");
        }
        subscription = changedSubscription;
      } else {
        const [cancelError] = await tryFn(() => cancelStripeSubscription(existingSubscription.id));
        if (cancelError) console.error(cancelError);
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
      console.error(error);
      throw AppError.internal("Unable to start the subscription");
    }
    subscription = createdSubscription;
  }

  const [paymentError, payment] = await tryFn(() => resolveSubscriptionPayment(subscription));
  if (paymentError || !payment) {
    console.error(paymentError);
    throw AppError.internal("Unable to start the subscription");
  }

  const requiresPayment =
    payment.amountDue > 0 && (subscription.status === "incomplete" || subscription.status === "past_due");
  if (requiresPayment && !payment.clientSecret) {
    throw AppError.internal("Unable to start the subscription");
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
