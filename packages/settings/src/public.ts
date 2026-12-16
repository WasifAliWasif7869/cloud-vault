import { describePlan } from "./plans.js";
import { type AppSettings, PLAN_IDS, type PlanId, type PlanLimits } from "./schema.js";

export interface PublicPlan {
  id: PlanId;
  name: string;
  tagline: string;
  enabled: boolean;
  price: number;
  billingPeriod: "forever" | "month";
  limits: PlanLimits;
  highlights: string[];
}

export interface PublicSettings {
  version: number;
  features: AppSettings["features"];
  maintenance: AppSettings["maintenance"];
  announcement: AppSettings["announcement"];
  chat: Pick<AppSettings["chat"], "messageMaxLength">;
  plans: PublicPlan[];
}

export const toPublicSettings = (settings: AppSettings, version: number): PublicSettings => ({
  version,
  features: settings.features,
  maintenance: settings.maintenance,
  announcement: settings.announcement,
  chat: { messageMaxLength: settings.chat.messageMaxLength },
  plans: PLAN_IDS.map((id) => {
    const plan = settings.plans[id];
    return {
      id,
      name: plan.name,
      tagline: plan.tagline,
      enabled: plan.enabled,
      price: plan.price,
      billingPeriod: plan.billingPeriod,
      limits: plan.limits,
      highlights: describePlan(plan, settings.features),
    };
  }),
});
