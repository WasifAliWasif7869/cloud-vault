import type Stripe from "stripe";
import { config } from "../../config/index.js";
import { applySetupIntentPaymentMethod } from "./stripe.payment-methods.js";
import { stripe, toSubscriptionEvent } from "./stripe.shared.js";
import { retrieveStripeSubscription } from "./stripe.subscriptions.js";
import type { StripeSubscriptionEvent, StripeWebhookEvent } from "./stripe.types.js";

const SUBSCRIPTION_EVENT_TYPES: Stripe.Event.Type[] = [
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
];
const INVOICE_EVENT_TYPES: Stripe.Event.Type[] = ["invoice.payment_succeeded", "invoice.payment_failed"];
const SETUP_INTENT_EVENT_TYPES: Stripe.Event.Type[] = ["setup_intent.succeeded"];

export const verifyStripeEvent = (payload: Buffer, signature: string): Promise<StripeWebhookEvent> =>
  stripe.webhooks.constructEventAsync(payload, signature, config.stripeWebhookSecret);

export const isSubscriptionRelatedEvent = (event: StripeWebhookEvent) =>
  SUBSCRIPTION_EVENT_TYPES.includes(event.type) ||
  INVOICE_EVENT_TYPES.includes(event.type) ||
  SETUP_INTENT_EVENT_TYPES.includes(event.type);

export const resolveStripeEvent = async (event: StripeWebhookEvent): Promise<StripeSubscriptionEvent | null> => {
  if (SUBSCRIPTION_EVENT_TYPES.includes(event.type)) {
    const subscription = event.data.object as Stripe.Subscription;
    return toSubscriptionEvent(subscription, event.type === "customer.subscription.deleted");
  }

  if (INVOICE_EVENT_TYPES.includes(event.type)) {
    const invoice = event.data.object as Stripe.Invoice;
    const subscription = invoice.parent?.subscription_details?.subscription;
    if (!subscription) return null;
    const subscriptionId = typeof subscription === "string" ? subscription : subscription.id;
    const resolved = await toSubscriptionEvent(await retrieveStripeSubscription(subscriptionId), false);
    return {
      ...resolved,
      invoice: {
        amountDue: invoice.amount_due,
        amountPaid: invoice.amount_paid,
        billingReason: invoice.billing_reason,
        hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
      },
    };
  }

  if (SETUP_INTENT_EVENT_TYPES.includes(event.type)) {
    return applySetupIntentPaymentMethod(event.data.object as Stripe.SetupIntent);
  }

  return null;
};
