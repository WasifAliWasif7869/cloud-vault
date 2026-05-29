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

export const PLAN_BADGE_CLASS: Record<PlanId, string> = {
  free: "bg-muted text-muted-foreground",
  pro: "bg-sky-500/15 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
  premium:
    "bg-amber-500/15 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300",
};
