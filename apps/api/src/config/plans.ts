import { describePlan, PLAN_IDS, type PlanId, type PlanSettings } from "@cloudvault/settings";
import type { UserSubscriptionType } from "../db/models/user.model.js";
import { AppError } from "../lib/app-error.js";
import { getSettings } from "../lib/settings/index.js";

export const PLAN_KEYS = ["FREE", "PRO", "PREMIUM"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

export const PAID_PLAN_KEYS = ["PRO", "PREMIUM"] as const;
export type PaidPlanKey = (typeof PAID_PLAN_KEYS)[number];

export const PLAN_ID_BY_KEY: Record<PlanKey, PlanId> = { FREE: "free", PRO: "pro", PREMIUM: "premium" };

export const toPlanId = (id: string | null | undefined): PlanId => PLAN_IDS.find((planId) => planId === id) ?? "free";

export type Plan = PlanSettings & {
  id: PlanId;
  priceId: string | null;
  totalStorageBytes: number;
  features: string[];
};

export const getPlan = (key: PlanKey): Plan => {
  const id = PLAN_ID_BY_KEY[key];
  const settings = getSettings();
  const plan = settings.plans[id];
  return {
    ...plan,
    id,
    priceId: plan.stripePriceId,
    totalStorageBytes: plan.limits.storageBytes,
    features: describePlan(plan, settings.features),
  };
};

export const getPlans = () => PLAN_KEYS.map(getPlan);

export const getPlanKeyByPriceId = (priceId: string): PlanKey | null =>
  PLAN_KEYS.find((key) => {
    const plan = getSettings().plans[PLAN_ID_BY_KEY[key]];
    return plan.stripePriceId === priceId || plan.previousStripePriceIds.includes(priceId);
  }) ?? null;

export const getPlanDefaults = (planKey: PlanKey): UserSubscriptionType => {
  const plan = getPlan(planKey);
  return {
    id: plan.id,
    name: plan.name,
    billingPeriod: plan.billingPeriod,
    totalStorageBytes: plan.totalStorageBytes,
    used: 0,
    customerId: null,
    subscriptionId: null,
    status: null,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: null,
    card: { brand: null, last4: null, expMonth: null, expYear: null },
  };
};

export const getPurchasablePlan = (key: PaidPlanKey) => {
  const plan = getPlan(key);
  if (!plan.enabled || !plan.priceId) {
    throw new AppError(400, `The ${plan.name} plan isn't available right now.`);
  }
  return { ...plan, priceId: plan.priceId };
};
