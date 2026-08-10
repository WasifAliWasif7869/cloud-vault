import type { PaymentMethodCard, Subscription } from "@/hooks/use-get-profile";
import type Stripe from "stripe";

const LIVE_STATUSES: Stripe.Subscription.Status[] = [
  "active",
  "trialing",
  "past_due",
  "unpaid",
];

export function hasLiveSubscription(subscription?: Subscription) {
  return Boolean(
    subscription?.subscriptionId &&
    subscription.status &&
    LIVE_STATUSES.includes(subscription.status),
  );
}

export function isSubscriptionActive(subscription?: Subscription) {
  return Boolean(
    subscription?.subscriptionId && subscription.status === "active",
  );
}

export function isSubscriptionPastDue(subscription?: Subscription) {
  return subscription?.status === "past_due";
}

export function isSubscriptionUnpaid(subscription?: Subscription) {
  return subscription?.status === "unpaid";
}

export function hasPaymentIssue(subscription?: Subscription) {
  return (
    isSubscriptionPastDue(subscription) || isSubscriptionUnpaid(subscription)
  );
}

export function isSubscriptionCancelling(subscription?: Subscription) {
  return (
    isSubscriptionActive(subscription) &&
    Boolean(subscription?.cancelAtPeriodEnd)
  );
}

export function hasCardDetails(card?: PaymentMethodCard | null) {
  return Boolean(card?.last4 && card.expMonth && card.expYear);
}
