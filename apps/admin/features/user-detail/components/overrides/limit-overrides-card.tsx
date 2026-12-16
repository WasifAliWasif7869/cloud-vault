"use client";

import { userLimitOverridesSchema } from "@cloudvault/settings";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { CheckIcon } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormProvider } from "@/components/shared/form";
import FormButton from "@/components/shared/form-button";
import SectionCard from "@/components/shared/section-card";
import {
  fieldPathFor,
  LIMIT_FIELDS,
  limitIssueMessage,
} from "@/features/shared/lib/limits";
import { useUpdateUser } from "../../hooks/use-update-user";
import { useUserDetail } from "../../hooks/use-user-detail";
import {
  toLimitOverrides,
  toLimitOverridesFormValues,
} from "../../lib/limit-overrides";
import {
  limitOverridesSchema,
  type LimitOverridesFormValues,
} from "../../schemas/limit-overrides.schema";
import ClearOverridesButton from "./clear-overrides-button";
import LimitOverrideField from "./limit-override-field";
import OverridesSummary from "./overrides-summary";
import PlanPrefillField from "./plan-prefill-field";

export default function LimitOverridesCard() {
  const { data } = useUserDetail();
  const { mutate, isPending } = useUpdateUser();
  const values = data
    ? toLimitOverridesFormValues(data.limitOverrides, data.planLimits)
    : undefined;
  const form = useForm<LimitOverridesFormValues>({
    resolver: standardSchemaResolver(limitOverridesSchema),
    values,
  });

  function onSubmit(formValues: LimitOverridesFormValues) {
    const result = userLimitOverridesSchema.safeParse(
      toLimitOverrides(formValues),
    );
    if (!result.success) {
      for (const issue of result.error.issues) {
        form.setError(
          fieldPathFor(String(issue.path[0])) as keyof LimitOverridesFormValues,
          { message: limitIssueMessage(issue) },
        );
      }
      return;
    }
    mutate(
      { limitOverrides: result.data },
      { onSuccess: () => toast.success("Custom limits saved.") },
    );
  }

  if (!data) return null;

  return (
    <SectionCard
      title="Custom limits"
      description="Override this person's plan. Leave a field empty to use the plan's limit, shown as the placeholder."
      action={<ClearOverridesButton />}
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-5"
      >
        <OverridesSummary />
        <PlanPrefillField />
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
          {LIMIT_FIELDS.map((field) => (
            <LimitOverrideField key={field.key} field={field} />
          ))}
        </div>
        <div className="flex justify-end">
          <FormButton type="submit" variant="brand">
            <CheckIcon />
            Save limits
          </FormButton>
        </div>
      </FormProvider>
    </SectionCard>
  );
}
