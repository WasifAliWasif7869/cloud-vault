const GB = 1024 * 1024 * 1024;

export const PLANS = {
  FREE: {
    id: "free",
    name: "Free",
    price: 0,
    billingPeriod: "forever",
    totalStorageBytes: 3 * GB,
    used: 0,
  },
  PRO: {
    id: "pro",
    name: "Pro",
    price: 500,
    billingPeriod: "month",
    totalStorageBytes: 100 * GB,
    used: 0,
  },
  PREMIUM: {
    id: "premium",
    name: "Premium",
    price: 1500,
    billingPeriod: "month",
    totalStorageBytes: 1000 * GB,
    used: 0,
  },
} as const;

export const PLAN_LIST = [PLANS.FREE, PLANS.PRO, PLANS.PREMIUM] as const;

export type PlanKey = keyof typeof PLANS;
export type Plan = (typeof PLANS)[PlanKey];
export type PlanId = Plan["id"];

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

export type PlanFeature = {
  label: string;
} & Record<PlanId, string | false>;

export const PLAN_FEATURE_MATRIX: PlanFeature[] = [
  {
    label: "High-Speed Storage",
    free: "3 GB High-Speed Storage",
    pro: "100 GB High-Speed Storage",
    premium: "1 TB (1,000 GB) Storage",
  },
  {
    label: "Standard File Viewers (PDFs, Docs, Images)",
    free: "Standard File Viewers (PDFs, Docs, Images)",
    pro: "Standard File Viewers (PDFs, Docs, Images)",
    premium: "Standard File Viewers (PDFs, Docs, Images)",
  },
  {
    label: "Full Media Player (Video Seeking, Storyboards & Hover Thumbnails)",
    free: "Basic Video/Audio Playback",
    pro: "Full Media Player (Video Seeking, Storyboards & Hover Thumbnails)",
    premium: "Full Media Suite with Adaptive Quality Streaming",
  },
  {
    label: "Linked Google Drive Accounts (Real-Time Sync)",
    free: "1 Linked Google Drive Account (Real-Time Sync)",
    pro: "Up to 3 Linked Google Drive Accounts",
    premium: "Unlimited Linked Google Drive Accounts Sync",
  },
  {
    label: "AI File Chat",
    free: "AI File Chat (10 Prompts / Day)",
    pro: "Extended AI File Chat (300 Prompts / Day)",
    premium: "Unlimited AI File Chat (Priority Model Response Time)",
  },
  {
    label: "Isolated Proxy Browser",
    free: "Isolated Proxy Browser (Standard Speed, 5 GB Monthly Cap)",
    pro: "High-Speed Isolated Proxy Browser (Unlimited Bandwidth)",
    premium: "Priority Isolated Proxy Browser (Dedicated Connection Pool)",
  },
  {
    label: "Parallel Multi-Threaded Downloads (Uncapped Speeds)",
    free: "Standard Upload & Throttled Download Speeds",
    pro: "Parallel Multi-Threaded Downloads (Uncapped Speeds)",
    premium: "Maximum Parallel Upload/Download Throughput",
  },
  {
    label: "Resilient Chunked Uploads with Instant Deduplication",
    free: false,
    pro: "Resilient Chunked Uploads with Instant Deduplication",
    premium: "Resilient Chunked Uploads with Instant Deduplication",
  },
  {
    label: "Custom UI Backgrounds & Personal Wallpapers",
    free: false,
    pro: "Custom UI Backgrounds & Personal Wallpapers",
    premium: "Full UI Customization & Premium Visual Themes",
  },
  {
    label: "Full Session Management & Remote Logout Control",
    free: "Basic Session & Location Security",
    pro: "Full Session Management & Remote Logout Control",
    premium: "Advanced Security Audit (Detailed IP Logs & Session Control)",
  },
  {
    label: "Priority Technical Support",
    free: false,
    pro: false,
    premium: "Priority Technical Support",
  },
];

export const PLAN_BADGE_VARIANT = {
  free: "neutral",
  pro: "info",
  premium: "warning",
} as const satisfies Record<PlanId, "neutral" | "info" | "warning">;
