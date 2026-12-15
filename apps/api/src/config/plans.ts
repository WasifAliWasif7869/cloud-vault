import type { UserSubscriptionType } from "../db/models/user.model.js";

const GB = 1024 * 1024 * 1024;

export const PLANS = {
  FREE: {
    id: "free",
    name: "Free",
    priceId: null,
    price: 0,
    billingPeriod: "forever",
    totalStorageBytes: 3 * GB,
    used: 0,
    features: [
      "3 GB High-Speed Storage",
      "Standard File Viewers (PDFs, Docs, Images)",
      "Basic Video/Audio Playback",
      "1 Linked Google Drive Account (Real-Time Sync)",
      "AI File Chat (10 Prompts / Day)",
      "Isolated Proxy Browser (Standard Speed, 5 GB Monthly Cap)",
      "Standard Upload & Throttled Download Speeds",
      "Basic Session & Location Security",
    ],
  },
  PRO: {
    id: "pro",
    name: "Pro",
    priceId: "price_1U06yIDKyXbf91vMj5e5Jdhg",
    price: 500,
    billingPeriod: "month",
    totalStorageBytes: 100 * GB,
    used: 0,
    features: [
      "100 GB High-Speed Storage",
      "Full Media Player (Video Seeking, Storyboards & Hover Thumbnails)",
      "Extended AI File Chat (300 Prompts / Day)",
      "High-Speed Isolated Proxy Browser (Unlimited Bandwidth)",
      "Parallel Multi-Threaded Downloads (Uncapped Speeds)",
      "Resilient Chunked Uploads with Instant Deduplication",
      "Custom UI Backgrounds & Personal Wallpapers",
      "Up to 3 Linked Google Drive Accounts",
      "Full Session Management & Remote Logout Control",
    ],
  },
  PREMIUM: {
    id: "premium",
    name: "Premium",
    priceId: "price_1U0FOWDKyXbf91vM8cOppGS1",
    price: 1500,
    billingPeriod: "month",
    totalStorageBytes: 1000 * GB,
    used: 0,
    features: [
      "1 TB (1,000 GB) Storage",
      "Unlimited AI File Chat (Priority Model Response Time)",
      "Priority Isolated Proxy Browser (Dedicated Connection Pool)",
      "Maximum Parallel Upload/Download Throughput",
      "Full Media Suite with Adaptive Quality Streaming",
      "Unlimited Linked Google Drive Accounts Sync",
      "Full UI Customization & Premium Visual Themes",
      "Advanced Security Audit (Detailed IP Logs & Session Control)",
      "Priority Technical Support",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;

export const PAID_PLAN_KEYS = ["PRO", "PREMIUM"] as const;
export type PaidPlanKey = (typeof PAID_PLAN_KEYS)[number];

export const getPlanKeyByPriceId = (priceId: string): PlanKey | null => {
  const planKeys = Object.keys(PLANS) as PlanKey[];
  return planKeys.find((planKey) => PLANS[planKey].priceId === priceId) ?? null;
};

export const getPlanDefaults = (planKey: PlanKey): UserSubscriptionType => {
  const plan = PLANS[planKey];
  return {
    id: plan.id,
    name: plan.name,
    billingPeriod: plan.billingPeriod,
    totalStorageBytes: plan.totalStorageBytes,
    used: plan.used,
    customerId: null,
    subscriptionId: null,
    status: null,
    cancelAtPeriodEnd: false,
    currentPeriodEnd: null,
    card: { brand: null, last4: null, expMonth: null, expYear: null },
  };
};
