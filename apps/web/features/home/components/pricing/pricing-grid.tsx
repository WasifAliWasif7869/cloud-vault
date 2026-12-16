import { getEnabledPlans } from "@/lib/plans";
import { getPublicSettings } from "@/lib/public-settings";
import PricingCard from "./pricing-card";
import PricingCta from "./pricing-cta";

export default async function PricingGrid() {
  const plans = getEnabledPlans(await getPublicSettings());

  return (
    <div className="reveal mt-14 grid gap-6 lg:auto-cols-fr lg:grid-flow-col lg:items-start">
      {plans.map((plan) => (
        <PricingCard key={plan.id} plan={plan}>
          <PricingCta plan={plan} />
        </PricingCard>
      ))}
    </div>
  );
}
