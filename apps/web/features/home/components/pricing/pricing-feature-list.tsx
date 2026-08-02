import type { PlanId } from "@/lib/plans";
import { PLAN_FEATURES } from "../../lib/pricing";
import CheckItem from "../check-item";

export default function PricingFeatureList({ planId }: { planId: PlanId }) {
  return (
    <ul className="flex flex-col gap-3">
      {PLAN_FEATURES[planId].map((feature) => (
        <CheckItem key={feature}>{feature}</CheckItem>
      ))}
    </ul>
  );
}
