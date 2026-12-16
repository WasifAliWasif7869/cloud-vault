"use client";

import { FormProvider } from "@/components/shared/form";
import SectionCard from "@/components/shared/section-card";
import SelectField from "@/components/shared/select-field";
import SwitchField from "@/components/shared/switch-field";
import TextareaField from "@/components/shared/textarea-field";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import { ANNOUNCEMENT_TONE_OPTIONS } from "../../lib/settings";
import SectionFormFooter from "../section-form-footer";
import AnnouncementPreview from "./announcement-preview";

export default function AnnouncementSection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("announcement");

  return (
    <SectionCard
      title="Announcement banner"
      description="A short banner at the top of the app for every signed-in user."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <SwitchField name="enabled" label="Show the banner" />
        <SelectField
          name="tone"
          label="Tone"
          options={ANNOUNCEMENT_TONE_OPTIONS}
          className="w-40"
        />
        <TextareaField
          name="message"
          label="Message"
          maxLength={280}
          rows={2}
          description="Up to 280 characters."
        />
        <AnnouncementPreview />
        <SectionFormFooter section="announcement" />
      </FormProvider>
    </SectionCard>
  );
}
