"use client";

import { FormProvider } from "@/components/shared/form";
import SectionCard from "@/components/shared/section-card";
import SwitchField from "@/components/shared/switch-field";
import TextareaField from "@/components/shared/textarea-field";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import SectionFormFooter from "../section-form-footer";

export default function MaintenanceSection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("maintenance");

  return (
    <SectionCard
      title="Maintenance mode"
      description="Everyone except admins sees the message below and can't use CloudVault."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <SwitchField
          name="enabled"
          label="Maintenance mode"
          description="The API answers 503 to non-admins while this is on."
        />
        <TextareaField
          name="message"
          label="Message"
          maxLength={500}
          description="Up to 500 characters."
        />
        <SectionFormFooter section="maintenance" />
      </FormProvider>
    </SectionCard>
  );
}
