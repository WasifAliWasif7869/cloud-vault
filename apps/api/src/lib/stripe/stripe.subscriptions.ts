import type Stripe from "stripe";
import { logger } from "../../lib/logger.js";
import { tryFn } from "../global-functions.js";
import { stripe, toSubscriptionEvent } from "./stripe.shared.js";
import type { SubscriptionPayment } from "./stripe.types.js";

export const createStripeSubscription = ({
  customerId,
  priceId,
  metadata,
}: {
  customerId: string;
  priceId: string;
  metadata: Record<string, string>;
}) =>
  stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" },
    expand: ["latest_invoice.confirmation_secret", "default_payment_method", "customer"],
    metadata,
  });

export const listStripeSubscriptions = (customerId: string, limit: number = 1) =>
  stripe.subscriptions.list({ customer: customerId, limit });

export const retrieveStripeSubscription = (subscriptionId: string) =>
  stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["latest_invoice.confirmation_secret", "default_payment_method", "customer"],
  });

export const retrieveStripeSubscriptionEvent = async (subscriptionId: string) =>
  toSubscriptionEvent(await retrieveStripeSubscription(subscriptionId), false);

export const payStripeInvoice = ({ invoiceId, paymentMethodId }: { invoiceId: string; paymentMethodId: string }) =>
  stripe.invoices.pay(invoiceId, { payment_method: paymentMethodId });

export const resolveSubscriptionPaymentMethodId = (subscription: Stripe.Subscription) => {
  const subscriptionPaymentMethod = subscription.default_payment_method;
  if (subscriptionPaymentMethod) {
    return typeof subscriptionPaymentMethod === "string" ? subscriptionPaymentMethod : subscriptionPaymentMethod.id;
  }

  const customer = subscription.customer;
  if (typeof customer === "string" || customer.deleted) return null;

  const customerPaymentMethod = customer.invoice_settings?.default_payment_method;
  if (!customerPaymentMethod) return null;
  return typeof customerPaymentMethod === "string" ? customerPaymentMethod : customerPaymentMethod.id;
};

export const payStripeSubscriptionInvoice = async (subscription: Stripe.Subscription) => {
  const latestInvoice = subscription.latest_invoice;
  const invoiceId = typeof latestInvoice === "string" ? latestInvoice : latestInvoice?.id;
  const paymentMethodId = resolveSubscriptionPaymentMethodId(subscription);
  if (!invoiceId || !paymentMethodId) return subscription;

  const [payError] = await tryFn(() => payStripeInvoice({ invoiceId, paymentMethodId }));
  if (payError) logger.error({ err: payError, invoiceId }, "Failed to pay Stripe invoice");

  const [retrieveError, paidSubscription] = await tryFn(() => retrieveStripeSubscription(subscription.id));
  if (retrieveError)
    logger.error({ err: retrieveError, subscriptionId: subscription.id }, "Failed to retrieve subscription");

  return paidSubscription ?? subscription;
};

export const changeStripeSubscriptionPrice = ({
  subscription,
  priceId,
  metadata,
}: {
  subscription: Stripe.Subscription;
  priceId: string;
  metadata: Record<string, string>;
}) => {
  const currentItem = subscription.items.data[0];
  return stripe.subscriptions.update(subscription.id, {
    items: currentItem ? [{ id: currentItem.id, price: priceId }] : [{ price: priceId }],
    payment_behavior: "default_incomplete",
    proration_behavior: "always_invoice",
    expand: ["latest_invoice.confirmation_secret", "default_payment_method", "customer"],
    metadata,
  });
};

export const previewStripeSubscriptionChange = ({
  customerId,
  subscription,
  priceId,
}: {
  customerId: string;
  subscription: Stripe.Subscription;
  priceId: string;
}) => {
  const currentItem = subscription.items.data[0];
  return stripe.invoices.createPreview({
    customer: customerId,
    subscription: subscription.id,
    subscription_details: {
      items: currentItem ? [{ id: currentItem.id, price: priceId }] : [{ price: priceId }],
      proration_behavior: "always_invoice",
    },
  });
};

export const cancelStripeSubscription = async (subscriptionId: string) =>
  toSubscriptionEvent(await stripe.subscriptions.cancel(subscriptionId), true);

export const cancelStripeSubscriptionAtPeriodEnd = async (subscriptionId: string) =>
  toSubscriptionEvent(
    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
      expand: ["default_payment_method"],
    }),
    false,
  );

export const updateStripeSubscriptionPaymentMethod = async ({
  subscriptionId,
  paymentMethodId,
}: {
  subscriptionId: string;
  paymentMethodId: string;
}) =>
  toSubscriptionEvent(
    await stripe.subscriptions.update(subscriptionId, {
      default_payment_method: paymentMethodId,
      expand: ["default_payment_method"],
    }),
    false,
  );

export const resumeStripeSubscription = async (subscriptionId: string) =>
  toSubscriptionEvent(
    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: false,
      expand: ["default_payment_method"],
    }),
    false,
  );

export const resolveSubscriptionPayment = async (subscription: Stripe.Subscription): Promise<SubscriptionPayment> => {
  const latestInvoice = subscription.latest_invoice;
  if (!latestInvoice) return { clientSecret: null, amountDue: 0, invoiceStatus: null };

  const invoice =
    typeof latestInvoice !== "string" && latestInvoice.confirmation_secret
      ? latestInvoice
      : await stripe.invoices.retrieve(typeof latestInvoice === "string" ? latestInvoice : latestInvoice.id, {
          expand: ["confirmation_secret"],
        });

  return {
    clientSecret: invoice.confirmation_secret?.client_secret ?? null,
    amountDue: invoice.amount_due,
    invoiceStatus: invoice.status,
  };
};
