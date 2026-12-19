import type Stripe from "stripe";
import { logger } from "../../lib/logger.js";
import { tryFn } from "../global-functions.js";
import { detachCustomerPaymentMethods, setDefaultCustomerPaymentMethod } from "./stripe.customers.js";
import { stripe } from "./stripe.shared.js";
import {
  listStripeSubscriptions,
  payStripeInvoice,
  retrieveStripeSubscriptionEvent,
  updateStripeSubscriptionPaymentMethod,
} from "./stripe.subscriptions.js";
import type { StripeSubscriptionEvent } from "./stripe.types.js";

const UPDATABLE_SUBSCRIPTION_STATUSES = ["active", "trialing", "past_due", "incomplete", "unpaid", "paused"];

export const createStripeSetupIntent = (customerId: string) =>
  stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ["card"],
    usage: "off_session",
  });

export const applySetupIntentPaymentMethod = async (
  setupIntent: Stripe.SetupIntent,
): Promise<StripeSubscriptionEvent | null> => {
  const customerId = typeof setupIntent.customer === "string" ? setupIntent.customer : setupIntent.customer?.id;
  const paymentMethodId =
    typeof setupIntent.payment_method === "string" ? setupIntent.payment_method : setupIntent.payment_method?.id;
  if (!customerId || !paymentMethodId) return null;

  await setDefaultCustomerPaymentMethod({ customerId, paymentMethodId });

  const subscriptions = await listStripeSubscriptions(customerId, 100);
  const updatableSubscriptions = subscriptions.data.filter((subscription) =>
    UPDATABLE_SUBSCRIPTION_STATUSES.includes(subscription.status),
  );
  if (!updatableSubscriptions.length) return null;

  const events = await Promise.all(
    updatableSubscriptions.map(async (subscription) => {
      const event = await updateStripeSubscriptionPaymentMethod({
        subscriptionId: subscription.id,
        paymentMethodId,
      });
      if (subscription.status !== "past_due") return event;

      const latestInvoice = subscription.latest_invoice;
      const invoiceId = typeof latestInvoice === "string" ? latestInvoice : latestInvoice?.id;
      if (!invoiceId) return event;

      const [payError] = await tryFn(() => payStripeInvoice({ invoiceId, paymentMethodId }));
      if (payError) {
        logger.error({ err: payError, invoiceId }, "Failed to pay Stripe invoice");
        return event;
      }

      return retrieveStripeSubscriptionEvent(subscription.id);
    }),
  );

  const [detachError] = await tryFn(() => detachCustomerPaymentMethods(customerId, paymentMethodId));
  if (detachError) logger.error({ err: detachError, customerId }, "Failed to detach payment methods");

  return events[0] ?? null;
};
