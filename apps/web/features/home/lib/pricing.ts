import type { Plan, PlanId } from "@/lib/plans";

export const FEATURED_PLAN_ID: PlanId = "pro";

export const getPlanCtaLabel = (plan: Plan) =>
  plan.price === 0 ? "Start free" : `Choose ${plan.name}`;
