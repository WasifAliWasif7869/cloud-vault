"use client";

import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import { useSubscription } from "@/hooks/use-subscription";
import { PLAN_FEATURE_MATRIX, type Plan } from "@/lib/plans";
import { formatBytes } from "@/lib/format";
import { FEATURED_PLAN_ID, PLAN_TAGLINE } from "../../lib/plan-config";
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
        <p className="text-sm text-pretty text-muted-foreground">
          {PLAN_TAGLINE[plan.id]}
        </p>
      </div>

      <PlanPrice price={plan.price} billingPeriod={plan.billingPeriod} />

      <p className="text-sm text-foreground-strong">
        {formatBytes(plan.totalStorageBytes, 0)} of storage
      </p>

      {children}

      <Separator />

      <ul className="flex flex-col gap-3">
        {PLAN_FEATURE_MATRIX.map((feature) => (
          <PlanFeatureItem
            key={feature.label}
            feature={feature}
            planId={plan.id}
          />
        ))}
      </ul>
    </div>
  );
}
