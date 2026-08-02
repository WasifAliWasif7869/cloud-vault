import { PLANS, type PlanId } from "@/lib/plans";

export const PRICING_PLANS = [PLANS.FREE, PLANS.PRO, PLANS.PREMIUM] as const;

export type PricingPlan = (typeof PRICING_PLANS)[number];

export const FEATURED_PLAN_ID: PlanId = "pro";

export const PLAN_TAGLINE = {
  free: "For a laptop's worth of things you care about.",
  pro: "For everything you'd hate to lose.",
  premium: "For an archive that keeps growing.",
} as const satisfies Record<PlanId, string>;

export const PLAN_CTA_LABEL = {
  free: "Start free",
  pro: "Choose Pro",
  premium: "Choose Premium",
} as const satisfies Record<PlanId, string>;

export const PLAN_FEATURES = {
  free: [
    "Google Drive connection",
    "Folders, rename, trash and restore",
    "Uploads up to 1 GB per file",
    "Image, video and audio previews",
  ],
  pro: [
    "Everything in Free",
    "Uploads up to 20 GB per file",
    "Share links with expiry",
    "Faster upload lanes",
    "Email support",
  ],
  premium: [
    "Everything in Pro",
    "No per-file size limit",
    "90-day trash retention",
    "Multiple Drive accounts",
    "Priority support",
  ],
} as const satisfies Record<PlanId, readonly string[]>;
