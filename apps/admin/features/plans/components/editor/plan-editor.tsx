"use client";

import {
  formatAmount,
  MIN_PAID_PRICE,
  planSchema,
  type PlanId,
} from "@cloudvault/settings";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import SectionCard from "@/components/shared/section-card";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { useUpdateSettings } from "@/features/shared/hooks/use-update-settings";
import { limitIssueMessage } from "@/features/shared/lib/limits";
import {
  formPathForPlanIssue,
  toPlanFormValues,
  toPlanSettings,
} from "../../lib/plan-form";
import {
  planFormSchema,
  type PlanFormValues,
} from "../../schemas/plan.schema";
import PlanPreview from "../preview/plan-preview";
import HighlightsEditor from "./highlights-editor";
import PlanBasicsFields from "./plan-basics-fields";
import PlanLimitsFields from "./plan-limits-fields";

export default function PlanEditor({ planId }: { planId: PlanId }) {
  const { data } = useAdminSettings();
  const { mutate, isPending } = useUpdateSettings();
  const original = data?.settings.plans[planId];
  const form = useForm<PlanFormValues>({
    resolver: standardSchemaResolver(planFormSchema),
    values: original ? toPlanFormValues(original) : undefined,
  });

  function onSubmit(values: PlanFormValues) {
    if (!data || !original) return;
    const plan = toPlanSettings(values, original);
    if (planId === "free") {
      plan.price = 0;
      plan.enabled = true;
    } else if (plan.price < MIN_PAID_PRICE) {
      form.setError("price", { message: `Paid plans cost at least ${formatAmount(MIN_PAID_PRICE)}` });
      return;
    }
    const result = planSchema.safeParse(plan);
    if (!result.success) {
      for (const issue of result.error.issues) {
        form.setError(formPathForPlanIssue(issue.path) as "name", {
          message: limitIssueMessage(issue),
        });
      }
      return;
    }
    mutate({
      section: "plans",
      value: { ...data.settings.plans, [planId]: result.data },
    });
  }

  if (!original) return null;

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      disabled={isPending}
      isPending={isPending}
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div className="flex min-w-0 flex-col gap-4">
        <SectionCard title="Basics">
          <PlanBasicsFields planId={planId} />
        </SectionCard>
        <SectionCard
          title="Limits"
          description="Daily quotas reset at midnight UTC. 0 means the feature isn't included."
        >
          <PlanLimitsFields />
        </SectionCard>
        <SectionCard
          title="Extra highlights"
          description="Shown after the generated list on the pricing page."
        >
          <HighlightsEditor />
        </SectionCard>
        <div className="flex justify-end">
          <FormButton type="submit" variant="brand">
            <CheckIcon />
            Save {original.name}
          </FormButton>
        </div>
      </div>
      <PlanPreview planId={planId} />
    </FormProvider>
  );
}
