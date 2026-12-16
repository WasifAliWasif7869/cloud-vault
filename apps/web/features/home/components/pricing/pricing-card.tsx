import type { ReactNode } from "react";
import { Badge } from "@cloudvault/ui/components/badge";
import type { Plan } from "@/lib/plans";
import { FEATURED_PLAN_ID } from "../../lib/pricing";
import PricingFeatureList from "./pricing-feature-list";
import PricingPrice from "./pricing-price";

interface PricingCardProps {
  plan: Plan;
  children: ReactNode;
}

export default function PricingCard({ plan, children }: PricingCardProps) {
  const isFeatured = plan.id === FEATURED_PLAN_ID;

  return (
    <div
      data-featured={isFeatured || undefined}
      className="relative flex flex-col gap-6 rounded-xl border border-border bg-muted/40 p-6 data-featured:border-primary/50 data-featured:bg-primary/8 data-featured:ring-1 data-featured:ring-primary/40 data-featured:lg:-mt-4 data-featured:lg:pt-10"
    >
      {isFeatured && (
        <Badge variant="info" className="absolute end-6 -top-2.5">
          Most popular
        </Badge>
      )}

      <div className="flex flex-col gap-1.5">
        <h3 className="text-lg">{plan.name}</h3>
        {plan.tagline && (
          <p className="text-sm text-pretty text-muted-foreground">
            {plan.tagline}
          </p>
        )}
      </div>

      <PricingPrice price={plan.price} billingPeriod={plan.billingPeriod} />

      {children}

      <PricingFeatureList highlights={plan.highlights} />
    </div>
  );
}
