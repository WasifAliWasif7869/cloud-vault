import { PRICING_PLANS } from "../../lib/pricing";
import PricingCard from "./pricing-card";
import PricingCta from "./pricing-cta";

export default function PricingGrid() {
  return (
    <div className="reveal mt-14 grid gap-6 lg:grid-cols-3 lg:items-start">
      {PRICING_PLANS.map((plan) => (
        <PricingCard key={plan.id} plan={plan}>
          <PricingCta planId={plan.id} />
        </PricingCard>
      ))}
    </div>
  );
}
