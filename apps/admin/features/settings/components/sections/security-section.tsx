"use client";

import { FormProvider } from "@/components/shared/form";
import InputField from "@/components/shared/input-field";
import SectionCard from "@/components/shared/section-card";
import { toNumber } from "@/features/shared/lib/settings";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import SectionFormFooter from "../section-form-footer";

export default function SecuritySection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("security");

  return (
    <SectionCard
      title="Security"
      description="How long people stay signed in."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <InputField
          name="sessionLifetimeDays"
          label="Session lifetime (days)"
          description="1 to 90 days. Idle sessions end after this long."
          rules={{ setValueAs: toNumber }}
          autoComplete="off"
        />
        <SectionFormFooter section="security" />
      </FormProvider>
    </SectionCard>
  );
}
