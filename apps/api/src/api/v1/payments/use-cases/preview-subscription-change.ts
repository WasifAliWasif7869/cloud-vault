import type Stripe from "stripe";
import { getPlan, getPlanKeyByPriceId, getPurchasablePlan, type PaidPlanKey } from "../../../../config/plans.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import {
  previewStripeSubscriptionChange,
  retrieveStripeSubscription,
} from "../../../../lib/stripe/stripe.subscriptions.js";

const isProrationLine = (line: Stripe.InvoiceLineItem) =>
  line.parent?.subscription_item_details?.proration ?? line.parent?.invoice_item_details?.proration ?? false;

export const previewSubscriptionChange = async ({ user, plan }: { user: AuthUserType; plan: PaidPlanKey }) => {
  const selectedPlan = getPurchasablePlan(plan);
  const customerId = user.subscription?.customerId;
  const existingSubscriptionId = user.subscription?.subscriptionId;
  if (!customerId || !existingSubscriptionId) {
    throw AppError.badRequest("You do not have an active plan to upgrade");
  }

  const [retrieveError, currentSubscription] = await tryFn(() => retrieveStripeSubscription(existingSubscriptionId));
  if (retrieveError) logger.error({ err: retrieveError }, "Failed to retrieve current subscription");
  if (currentSubscription?.status !== "active") {
    throw AppError.badRequest("You do not have an active plan to upgrade");
  }

  const currentPriceId = currentSubscription.items.data[0]?.price.id ?? null;
  const currentPlan = getPlan((currentPriceId && getPlanKeyByPriceId(currentPriceId)) || "FREE");

  if (currentPriceId === selectedPlan.priceId) {
    throw AppError.badRequest(`You are already subscribed to the ${selectedPlan.name} plan`);
  }

  const [previewError, invoice] = await tryFn(() =>
    previewStripeSubscriptionChange({
      customerId,
      subscription: currentSubscription,
      priceId: selectedPlan.priceId,
    }),
  );
  if (previewError || !invoice) {
    logger.error({ err: previewError }, "Failed to preview subscription change");
    throw AppError.internal("Unable to preview the plan change");
  }

  const { prorationCredit, prorationCharge } = invoice.lines.data.reduce(
    (totals, line) => {
      if (!isProrationLine(line)) return totals;
      if (line.amount < 0) totals.prorationCredit += Math.abs(line.amount);
      else totals.prorationCharge += line.amount;
      return totals;
    },
    { prorationCredit: 0, prorationCharge: 0 },
  );

  const endingBalance = invoice.ending_balance ?? invoice.starting_balance;

  return {
    currentPlan,
    plan: selectedPlan,
    isProrated: true,
    currency: invoice.currency,
    subtotal: invoice.subtotal,
    total: invoice.total,
    amountDue: invoice.amount_due,
    prorationCredit,
    prorationCharge,
    creditBalanceApplied: endingBalance - invoice.starting_balance,
    remainingCreditBalance: endingBalance,
    requiresPayment: invoice.amount_due > 0,
    nextBillingDate: invoice.next_payment_attempt ?? invoice.period_end,
    lines: invoice.lines.data.map((line) => ({
      description: line.description,
      amount: line.amount,
      isProration: isProrationLine(line),
      periodStart: line.period.start,
      periodEnd: line.period.end,
    })),
  };
};
