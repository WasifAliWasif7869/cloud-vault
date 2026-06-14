const GB = 1024 * 1024 * 1024;

export const PLANS = {
  FREE: {
    id: "free",
    name: "Free",
    price: 0,
    billingPeriod: "forever",
    storageBytes: 3 * GB,
    usage: 0,
  },
  PRO: {
    id: "pro",
    name: "Pro",
    price: 7,
    billingPeriod: "month",
    storageBytes: 100 * GB,
    usage: 0,
  },
  PREMIUM: {
    id: "premium",
    name: "Premium",
    price: 15,
    billingPeriod: "month",
    storageBytes: 1000 * GB,
    usage: 0,
  },
} as const;

export type PlanId = (typeof PLANS)[keyof typeof PLANS]["id"];

export const PLAN_BADGE_VARIANT = {
  free: "neutral",
  pro: "info",
  premium: "warning",
} as const satisfies Record<PlanId, "neutral" | "info" | "warning">;
