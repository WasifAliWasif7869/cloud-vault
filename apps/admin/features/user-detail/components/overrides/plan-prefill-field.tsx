"use client";

import { PLAN_IDS, type PlanId } from "@cloudvault/settings";
import { Label } from "@cloudvault/ui/components/label";
import { useId, useState } from "react";
import { useFormContext } from "@/components/shared/form";
import SelectMenu from "@/components/shared/select-menu";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { useUserDetail } from "../../hooks/use-user-detail";
import {
  planPrefillOverrides,
  toLimitOverridesFormValues,
} from "../../lib/limit-overrides";
import type { LimitOverridesFormValues } from "../../schemas/limit-overrides.schema";

export default function PlanPrefillField() {
  const { reset, disabled } = useFormContext<LimitOverridesFormValues>();
  const { data: settings } = useAdminSettings();
  const { data } = useUserDetail();
  const [planId, setPlanId] = useState<PlanId | "">("");
  const inputId = useId();
  const descriptionId = `${inputId}-description`;

  if (!data) return null;
  const userPlanLimits = data.planLimits;
  const currentPlanId = data.user.plan.id;

  const options = PLAN_IDS.map((id) => ({
    value: id,
    label: settings?.settings.plans[id].name ?? id,
    hint: id === currentPlanId ? "Current plan" : undefined,
  }));

  function handleSelect(next: PlanId | "") {
    if (!settings || !next) return;
    setPlanId(next);
    const overrides = planPrefillOverrides(
      settings.settings.plans[next].limits,
      userPlanLimits,
    );
    reset(toLimitOverridesFormValues(overrides, userPlanLimits), {
      keepDefaultValues: true,
    });
  }

  return (
    <div className="flex flex-col gap-2 sm:max-w-xs">
      <Label htmlFor={inputId}>Fill from a plan</Label>
      <SelectMenu
        id={inputId}
        value={planId}
        onValueChange={handleSelect}
        options={options}
        disabled={disabled || !settings}
        className="w-full"
        aria-describedby={descriptionId}
      />
      <p id={descriptionId} className="text-xs text-muted-foreground">
        Copies that plan&apos;s limits into the fields below. Adjust any of
        them, then save.
      </p>
    </div>
  );
}
