import type Stripe from "stripe";
import type { UserCardType } from "../../db/models/user.model.js";

export type SubscriptionPayment = {
  clientSecret: string | null;
  amountDue: number;
  invoiceStatus: string | null;
};

export type StripeSubscriptionEvent = {
  isDeleted: boolean;
  subscriptionId: string;
  customerId: string;
  status: Stripe.Subscription.Status;
  priceId: string | null;
  userId: string | null;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: number | null;
  card: UserCardType | null;
};

export type StripeWebhookEvent = Stripe.Event;
