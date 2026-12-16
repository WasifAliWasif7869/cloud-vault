"use client";

import { FormProvider } from "@/components/shared/form";
import InputField from "@/components/shared/input-field";
import SectionCard from "@/components/shared/section-card";
import { toNumber } from "@/features/shared/lib/settings";
import { useSettingsSectionForm } from "../../hooks/use-settings-section-form";
import SectionFormFooter from "../section-form-footer";
import ChatModelField from "./chat-model-field";
import ChatProviderField from "./chat-provider-field";

const NUMBER_RULES = { setValueAs: toNumber };

export default function ChatSection() {
  const { form, onSubmit, isPending } = useSettingsSectionForm("chat");

  return (
    <SectionCard
      title="AI chat"
      description="Which model answers, and how much it can read and write."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <ChatProviderField />
          <ChatModelField />
          <InputField
            name="maxOutputTokens"
            label="Max reply tokens"
            description="256 to 32,768."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
          <InputField
            name="historyLimit"
            label="Messages of history"
            description="2 to 200 earlier messages sent with each turn."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
          <InputField
            name="messageMaxLength"
            label="Max message length"
            description="100 to 100,000 characters."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
          <InputField
            name="maxToolRounds"
            label="Tool rounds per reply"
            description="0 to 10. 0 turns tools off."
            rules={NUMBER_RULES}
            autoComplete="off"
          />
        </div>
        <SectionFormFooter section="chat" />
      </FormProvider>
    </SectionCard>
  );
}
