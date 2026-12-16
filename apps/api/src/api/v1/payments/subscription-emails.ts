import { toMinorUnits } from "@cloudvault/settings";
import type Stripe from "stripe";
import { getPlan, getPlanDefaults, getPlanKeyByPriceId } from "../../../config/plans.js";
import type { UserSubscriptionType } from "../../../db/models/user.model.js";
import { formatBillingDate, formatPrice } from "../../../lib/emails/email.utils.js";
import type { SendEmailPayload } from "../../../lib/emails/email-templates.js";
import { notifyUser } from "../../../lib/notifications/notify-user.js";
import type { StripeSubscriptionEvent } from "../../../lib/stripe/stripe.types.js";
import type { NotificationPayload } from "../../../types/socket.js";

type SubscriptionEmailContext = {
  recipient: { userId: string; name: string; email: string };
  previous: UserSubscriptionType;
  updated: UserSubscriptionType;
  event: StripeSubscriptionEvent;
  webhook?: { eventId: string; eventType: Stripe.Event.Type };
};

type SubscriptionNotificationName =
  | "paymentFailed"
  | "paymentReceived"
  | "subscriptionEnded"
  | "subscriptionCancelScheduled"
  | "subscriptionResumed"
  | "subscriptionActivated";

type ResolvedSubscriptionEmail = {
  payload: Extract<SendEmailPayload, { name: SubscriptionNotificationName }>;
  inApp: Pick<NotificationPayload, "title" | "message" | "tone">;
  dedupeKey: string;
};

const priceOf = (priceId: string | null) => {
  const planKey = priceId ? getPlanKeyByPriceId(priceId) : null;
  return planKey ? toMinorUnits(getPlan(planKey).price) : 0;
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
    const amountDue = event.invoice?.amountDue ?? amountInCents;
    return {
      dedupeKey: webhook.eventId,
      payload: {
        name: "paymentFailed",
        to,
        props: {
          name,
          planName: previous.name,
          amountInCents: amountDue,
          card: updated.card,
          invoiceUrl: event.invoice?.hostedInvoiceUrl ?? null,
        },
      },
      inApp: {
        title: "Payment failed",
        message: `We couldn't charge ${formatPrice(amountDue)} for your ${previous.name} plan. Update your payment method under Plan in account settings.`,
        tone: "error",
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
      inApp: {
        title: "Payment received",
        message: `Your ${updated.name} plan renewed for ${formatPrice(event.invoice.amountPaid)}.`,
        tone: "success",
      },
    };
  }

  if (eventType === "customer.subscription.deleted" || updated.id === getPlanDefaults("FREE").id) {
    if (previous.id === getPlanDefaults("FREE").id) return null;
    return {
      dedupeKey: `${subscriptionId}-${previous.id}`,
      payload: {
        name: "subscriptionEnded",
        to,
        props: { name, planName: previous.name, freeStorageBytes: getPlanDefaults("FREE").totalStorageBytes },
      },
      inApp: {
        title: "Your plan has ended",
        message: `Your ${previous.name} plan has ended and your account is now on the free plan.`,
        tone: "warning",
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
          freeStorageBytes: getPlanDefaults("FREE").totalStorageBytes,
        },
      },
      inApp: {
        title: "Plan cancelled",
        message: `Your ${updated.name} plan won't renew and ends on ${formatBillingDate(updated.currentPeriodEnd)}.`,
        tone: "info",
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
      inApp: {
        title: "Plan resumed",
        message: `Your ${updated.name} plan will renew as usual on ${formatBillingDate(updated.currentPeriodEnd)}.`,
        tone: "success",
      },
    };
  }

  if (updated.id !== previous.id) {
    const previousPlanName = previous.id === getPlanDefaults("FREE").id ? null : previous.name;
    return {
      dedupeKey: `${subscriptionId}-${updated.id}-${updated.currentPeriodEnd}`,
      payload: {
        name: "subscriptionActivated",
        to,
        props: {
          name,
          planName: updated.name,
          previousPlanName,
          storageBytes: updated.totalStorageBytes,
          priceInCents: amountInCents,
          billingPeriod: updated.billingPeriod,
          renewsOn: updated.currentPeriodEnd,
        },
      },
      inApp: {
        title: previousPlanName ? `You moved to ${updated.name}` : `Your ${updated.name} plan is active`,
        message: `Your storage limit and features have been updated for the ${updated.name} plan.`,
        tone: "success",
      },
    };
  }

  return null;
};

export const notifySubscriptionChange = async (context: SubscriptionEmailContext) => {
  const resolved = resolveSubscriptionEmail(context);
  if (!resolved) return;

  const { payload, inApp, dedupeKey } = resolved;
  await notifyUser({
    userId: context.recipient.userId,
    event: payload.name,
    email: () => payload,
    emailOptions: { jobId: `${payload.name}-${dedupeKey}` },
    inApp,
  });
};
