import type { PlanId } from "@cloudvault/settings";

export const PLAN_BADGE_VARIANT = {
  free: "neutral",
  pro: "info",
  premium: "warning",
} as const satisfies Record<PlanId, "neutral" | "info" | "warning">;
