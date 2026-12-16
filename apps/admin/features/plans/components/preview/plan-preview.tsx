"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { Separator } from "@cloudvault/ui/components/separator";
import {
  describePlan,
  formatPrice,
  type PlanId,
} from "@cloudvault/settings";
import { CheckIcon } from "lucide-react";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { toPlanSettings } from "../../lib/plan-form";
import type { PlanFormValues } from "../../schemas/plan.schema";

export default function PlanPreview({ planId }: { planId: PlanId }) {
  const { control } = useFormContext<PlanFormValues>();
  const values = useWatch({ control }) as PlanFormValues;
  const { data } = useAdminSettings();
  const original = data?.settings.plans[planId];
  if (!data || !original || !values.limits) return null;

  const plan = toPlanSettings(values, original);
  const highlights = describePlan(plan, data.settings.features);

  return (
    <aside className="flex flex-col gap-2 lg:sticky lg:top-4">
      <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
        Live preview
      </span>
      <div
        data-disabled={!plan.enabled || undefined}
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 data-disabled:opacity-60"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg">{plan.name || "Untitled plan"}</h3>
            {!plan.enabled && <Badge variant="neutral">Hidden</Badge>}
          </div>
          {plan.tagline && (
            <p className="text-sm text-pretty text-muted-foreground">
              {plan.tagline}
            </p>
          )}
        </div>
        <p className="text-2xl font-semibold text-foreground-strong tabular-nums">
          {formatPrice(plan.price, plan.billingPeriod)}
        </p>
        <Separator />
        <ul className="flex flex-col gap-2.5">
          {highlights.map((highlight, index) => (
            <li key={index} className="flex items-start gap-2 text-sm">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary-text" />
              <span className="text-pretty">{highlight}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-muted-foreground">
        Generated with the current feature switches. Turned-off features are
        left out.
      </p>
    </aside>
  );
}
