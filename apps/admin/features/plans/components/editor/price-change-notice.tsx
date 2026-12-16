"use client";

import type { PlanId } from "@cloudvault/settings";
import { TriangleAlertIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { formatAmount } from "@/lib/format";
import { priceFromInput } from "../../lib/plan-form";
import type { PlanFormValues } from "../../schemas/plan.schema";

export default function PriceChangeNotice({ planId }: { planId: PlanId }) {
  const { control } = useFormContext<PlanFormValues>();
  const price = useWatch({ control, name: "price" });
  const { data } = useAdminSettings();
  const current = data?.settings.plans[planId].price ?? 0;
  const next = priceFromInput(price);

  if (planId === "free" || next === current) return null;

  return (
    <p
      role="status"
      className="flex items-start gap-1.5 text-xs text-warning-text"
    >
      <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
      Saving creates a new Stripe price at {formatAmount(next)}. Existing
      subscribers stay on {formatAmount(current)}.
    </p>
  );
}
