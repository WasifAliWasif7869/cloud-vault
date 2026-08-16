import type Stripe from "stripe";
import { getPlanDefaults, getPlanKeyByPriceId, PLANS } from "../../../config/plans.js";
import type { UserSubscriptionType } from "../../../db/models/user.model.js";
import type { SendEmailPayload } from "../../../lib/emails/email-templates.js";
import type { StripeSubscriptionEvent } from "../../../lib/stripe/stripe.types.js";
import { queueEmail } from "../../../queues/send-email.js";

const FREE_PLAN = getPlanDefaults("FREE");

type SubscriptionEmailContext = {
  recipient: { name: string; email: string };
  previous: UserSubscriptionType;
  updated: UserSubscriptionType;
  event: StripeSubscriptionEvent;
  webhook?: { eventId: string; eventType: Stripe.Event.Type };
};

type ResolvedSubscriptionEmail = {
  payload: SendEmailPayload;
  dedupeKey: string;
};

const priceOf = (priceId: string | null) => {
  const planKey = priceId ? getPlanKeyByPriceId(priceId) : null;
  return planKey ? PLANS[planKey].price : 0;
};

const resolveSubscriptionEmail = ({
  recipient,
  previous,
  updated,
  event,
  webhook,
}: SubscriptionEmailContext): ResolvedSubscriptionEmail | null => {
  const eventType = webhook?.eventType;
  const to = recipient.email;
  const name = recipient.name;
  const amountInCents = priceOf(event.priceId);

  const subscriptionId = event.subscriptionId;

  if (webhook?.eventType === "invoice.payment_failed") {
    return {
      dedupeKey: webhook.eventId,
      payload: {
        name: "paymentFailed",
        to,
        props: {
          name,
          planName: previous.name,
          amountInCents: event.invoice?.amountDue ?? amountInCents,
          card: updated.card,
          invoiceUrl: event.invoice?.hostedInvoiceUrl ?? null,
        },
      },
    };
  }

  if (webhook?.eventType === "invoice.payment_succeeded") {
    if (event.invoice?.billingReason !== "subscription_cycle") return null;
    return {
      dedupeKey: webhook.eventId,
      payload: {
        name: "paymentReceived",
        to,
        props: {
          name,
          planName: updated.name,
          amountInCents: event.invoice.amountPaid,
          card: updated.card,
          renewsOn: updated.currentPeriodEnd,
        },
      },
    };
  }

  if (eventType === "customer.subscription.deleted" || updated.id === FREE_PLAN.id) {
    if (previous.id === FREE_PLAN.id) return null;
    return {
      dedupeKey: `${subscriptionId}-${previous.id}`,
      payload: {
        name: "subscriptionEnded",
        to,
        props: { name, planName: previous.name, freeStorageBytes: FREE_PLAN.totalStorageBytes },
      },
    };
  }

  if (updated.cancelAtPeriodEnd && !previous.cancelAtPeriodEnd) {
    return {
      dedupeKey: `${subscriptionId}-${updated.currentPeriodEnd}`,
      payload: {
        name: "subscriptionCancelScheduled",
        to,
        props: {
          name,
          planName: updated.name,
          endsOn: updated.currentPeriodEnd,
          freeStorageBytes: FREE_PLAN.totalStorageBytes,
        },
      },
    };
  }

  if (!updated.cancelAtPeriodEnd && previous.cancelAtPeriodEnd) {
    return {
      dedupeKey: `${subscriptionId}-${updated.currentPeriodEnd}`,
      payload: {
        name: "subscriptionResumed",
        to,
        props: {
          name,
          planName: updated.name,
          priceInCents: amountInCents,
          billingPeriod: updated.billingPeriod,
          renewsOn: updated.currentPeriodEnd,
        },
      },
    };
  }

  if (updated.id !== previous.id) {
    return {
      dedupeKey: `${subscriptionId}-${updated.id}-${updated.currentPeriodEnd}`,
      payload: {
        name: "subscriptionActivated",
        to,
        props: {
          name,
          planName: updated.name,
          previousPlanName: previous.id === FREE_PLAN.id ? null : previous.name,
          storageBytes: updated.totalStorageBytes,
          priceInCents: amountInCents,
          billingPeriod: updated.billingPeriod,
          renewsOn: updated.currentPeriodEnd,
        },
      },
    };
  }

  return null;
};

export const notifySubscriptionChange = async (context: SubscriptionEmailContext) => {
  const resolved = resolveSubscriptionEmail(context);
  if (!resolved) return;

  await queueEmail(resolved.payload, { jobId: `${resolved.payload.name}-${resolved.dedupeKey}` });
};
