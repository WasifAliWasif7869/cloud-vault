"use client";

import { Skeleton } from "@cloudvault/ui/components/skeleton";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { useSubscription } from "@/hooks/use-subscription";
import PlanCard from "./plan-card";
import PlanCta from "./plan-cta";

export default function PlanGrid() {
  const { data, isPending } = usePublicSettings();
  const { subscription } = useSubscription();
  const plans =
    data?.settings.plans.filter(
      (plan) => plan.enabled || plan.id === subscription?.id,
    ) ?? [];

  return (
    <div className="@container">
      <div className="grid grid-cols-1 items-stretch gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {isPending
          ? Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-96 rounded-xl" />
            ))
          : plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan}>
                <PlanCta plan={plan} />
              </PlanCard>
            ))}
      </div>
    </div>
  );
}
