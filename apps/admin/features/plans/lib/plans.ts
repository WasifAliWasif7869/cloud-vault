import type { PlanId } from "@cloudvault/settings";

export const MAX_EXTRA_HIGHLIGHTS = 8;

export const PLAN_TABS: { id: PlanId; label: string }[] = [
  { id: "free", label: "Free" },
  { id: "pro", label: "Pro" },
  { id: "premium", label: "Premium" },
];
