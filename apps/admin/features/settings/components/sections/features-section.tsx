"use client";

import { FormProvider } from "@/components/shared/form";
import SectionCard from "@/components/shared/section-card";
import SwitchField from "@/components/shared/switch-field";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import { FEATURE_KEYS, FEATURE_META } from "../../lib/settings";
import SectionFormFooter from "../section-form-footer";

export default function FeaturesSection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("features");

  return (
    <SectionCard
      title="Features"
      description="Turn whole features on or off for everyone. Plans can still limit them."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-4">
          {FEATURE_KEYS.map((key) => (
            <SwitchField
              key={key}
              name={key}
              label={FEATURE_META[key].label}
              description={FEATURE_META[key].description}
            />
          ))}
        </div>
        <SectionFormFooter section="features" />
      </FormProvider>
    </SectionCard>
  );
}
