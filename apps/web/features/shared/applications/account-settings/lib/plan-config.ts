import type { PlanId } from "@/lib/plans";

export const ACTIVATION_TIMEOUT_MS = 30_000;

export const FEATURED_PLAN_ID: PlanId = "premium";

export const PAYMENT_LOAD_ERROR_MESSAGE =
  "The payment form could not be loaded. Check your connection or any ad blocker, then try again.";

export const PLAN_TAGLINE = {
  free: "Enough room for the things you'd hate to lose.",
  pro: "Full-speed transfers and the complete media suite.",
  premium: "Everything, uncapped — with priority on every lane.",
} as const satisfies Record<PlanId, string>;

export const EXPIRE_ON = ["now", "endOfPeriod"] as const;
export type ExpireOn = (typeof EXPIRE_ON)[number];

export const CANCEL_OPTIONS: {
  expireOn: ExpireOn;
  title: string;
  description: string;
}[] = [
  {
    expireOn: "endOfPeriod",
    title: "At the end of the billing period",
    description:
      "Keep everything you're paying for until the period ends, then drop to Free. You can resume any time before then.",
  },
  {
    expireOn: "now",
    title: "Immediately",
    description:
      "Lose paid features right away and drop to Free now. The rest of this period is not refunded.",
  },
];
