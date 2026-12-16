"use client";

import type { ReactNode } from "react";
import { Separator } from "@cloudvault/ui/components/separator";
import { useSubscription } from "@/hooks/use-subscription";
import type { Plan } from "@/lib/plans";
import { FEATURED_PLAN_ID } from "../../lib/plan-config";
import PlanBadge from "./plan-badge";
import PlanFeatureItem from "./plan-feature-item";
import PlanPrice from "./plan-price";

interface PlanCardProps {
  plan: Plan;
  children: ReactNode;
}

export default function PlanCard({ plan, children }: PlanCardProps) {
  const { subscription } = useSubscription();

  return (
    <div
      data-featured={plan.id === FEATURED_PLAN_ID || undefined}
      data-current={subscription?.id === plan.id || undefined}
      className="relative flex h-full flex-col gap-5 rounded-xl border border-border bg-muted/40 p-6 data-current:border-info/40 data-current:bg-info/5 data-featured:border-primary/50 data-featured:bg-primary/8 data-featured:shadow-lg data-featured:shadow-primary/10 data-featured:ring-1 data-featured:ring-primary/40"
    >
      <PlanBadge planId={plan.id} />

      <div className="flex flex-col gap-1.5">
        <h3 className="text-lg">{plan.name}</h3>
        {plan.tagline && (
          <p className="text-sm text-pretty text-muted-foreground">
            {plan.tagline}
          </p>
        )}
      </div>

      <PlanPrice price={plan.price} billingPeriod={plan.billingPeriod} />

      {children}

      <Separator />

      <ul className="flex flex-col gap-3">
        {plan.highlights.map((highlight) => (
          <PlanFeatureItem key={highlight}>{highlight}</PlanFeatureItem>
        ))}
      </ul>
    </div>
  );
}
