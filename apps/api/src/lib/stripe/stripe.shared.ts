import Stripe from "stripe";
import { config } from "../../config/index.js";
import type { UserCardType } from "../../db/models/user.model.js";
import { logger } from "../../lib/logger.js";
import { tryFn } from "../global-functions.js";
import type { StripeSubscriptionEvent } from "./stripe.types.js";

export const stripe = new Stripe(config.stripeSecretKey);

export const toSubscriptionEvent = async (
  subscription: Stripe.Subscription,
  isDeleted: boolean,
): Promise<StripeSubscriptionEvent> => {
  const defaultPaymentMethod = subscription.default_payment_method;
  let card: UserCardType | null = null;

  if (!isDeleted && defaultPaymentMethod) {
    let paymentMethod: Stripe.PaymentMethod | null = null;

    if (typeof defaultPaymentMethod === "string") {
      const [error, retrievedPaymentMethod] = await tryFn(() => stripe.paymentMethods.retrieve(defaultPaymentMethod));
      if (error || !retrievedPaymentMethod) logger.error({ err: error }, "Failed to retrieve payment method");
      paymentMethod = retrievedPaymentMethod ?? null;
    } else {
      paymentMethod = defaultPaymentMethod;
    }

    if (paymentMethod?.card) {
      card = {
        brand: paymentMethod.card.brand,
        last4: paymentMethod.card.last4,
        expMonth: paymentMethod.card.exp_month,
        expYear: paymentMethod.card.exp_year,
      };
    }
  }

  return {
    isDeleted,
    subscriptionId: subscription.id,
    customerId: typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id,
    status: subscription.status,
    priceId: subscription.items.data[0]?.price.id ?? null,
    userId: subscription.metadata?.userId ?? null,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    currentPeriodEnd: subscription.items.data[0]?.current_period_end ?? null,
    card,
  };
};
