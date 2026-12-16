"use client";

import { FormProvider } from "@/components/shared/form";
import InputField from "@/components/shared/input-field";
import SectionCard from "@/components/shared/section-card";
import { toNumber } from "@/features/shared/lib/settings";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import SectionFormFooter from "../section-form-footer";

const NUMBER_RULES = { setValueAs: toNumber };

export default function SearchSection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("search");

  return (
    <SectionCard
      title="Smart Search"
      description="How many results come back and how sure a match must be."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <InputField
            name="resultLimit"
            label="Results per search"
            description="5 to 200."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
          <InputField
            name="minConfidence"
            label="Minimum confidence"
            description="0 to 1. Higher hides weaker matches."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
        </div>
        <SectionFormFooter section="search" />
      </FormProvider>
    </SectionCard>
  );
}
