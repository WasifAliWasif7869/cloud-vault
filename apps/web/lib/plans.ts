import type { PlanId, PublicPlan, PublicSettings } from "@cloudvault/settings";

export type { PlanId };
export type Plan = PublicPlan;

export type PlanKey = "FREE" | "PRO" | "PREMIUM";

export const PAID_PLAN_KEYS = ["PRO", "PREMIUM"] as const;
export type PaidPlanKey = (typeof PAID_PLAN_KEYS)[number];

export const PLAN_KEY_BY_ID = {
  free: "FREE",
  pro: "PRO",
  premium: "PREMIUM",
} as const satisfies Record<PlanId, PlanKey>;

export function getPaidPlanKey(planId: PlanId): PaidPlanKey | null {
  const key = PLAN_KEY_BY_ID[planId];
  return PAID_PLAN_KEYS.includes(key as PaidPlanKey)
    ? (key as PaidPlanKey)
    : null;
}

export const getEnabledPlans = (settings?: PublicSettings) =>
  settings?.plans.filter((plan) => plan.enabled) ?? [];

export const getPlan = (settings: PublicSettings | undefined, id: PlanId) =>
  settings?.plans.find((plan) => plan.id === id);

export const PLAN_BADGE_VARIANT = {
  free: "neutral",
  pro: "info",
  premium: "warning",
} as const satisfies Record<PlanId, "neutral" | "info" | "warning">;
