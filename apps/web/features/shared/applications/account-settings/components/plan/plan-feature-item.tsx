import type { PlanFeature, PlanId } from "@/lib/plans";
import { Check, X } from "lucide-react";

interface PlanFeatureItemProps {
  feature: PlanFeature;
  planId: PlanId;
}

export default function PlanFeatureItem({
  feature,
  planId,
}: PlanFeatureItemProps) {
  const value = feature[planId];

  return (
    <li
      data-excluded={value === false || undefined}
      className="flex items-start gap-2.5 text-sm text-foreground data-excluded:text-muted-foreground/70"
    >
      {value === false ? (
        <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" />
      ) : (
        <Check className="mt-0.5 size-4 shrink-0 text-primary-text" />
      )}
      <span className="text-pretty">
        {value === false ? feature.label : value}
      </span>
    </li>
  );
}
