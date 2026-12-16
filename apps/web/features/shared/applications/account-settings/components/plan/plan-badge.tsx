"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { useSubscription } from "@/hooks/use-subscription";
import type { PlanId } from "@/lib/plans";
import { Sparkles } from "lucide-react";
import { FEATURED_PLAN_ID } from "../../lib/plan-config";

export default function PlanBadge({ planId }: { planId: PlanId }) {
  const { subscription } = useSubscription();

  if (subscription?.id === planId) {
    return (
      <Badge variant="info" className="absolute inset-e-6 -top-2.5">
        Current plan
      </Badge>
    );
  }

  if (planId !== FEATURED_PLAN_ID) return null;

  return (
    <Badge variant="warning" className="absolute inset-e-6 -top-2.5">
      <Sparkles data-icon="inline-start" />
      Best value
    </Badge>
  );
}
