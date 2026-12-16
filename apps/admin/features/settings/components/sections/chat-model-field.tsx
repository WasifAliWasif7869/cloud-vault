"use client";

import type { AppSettings } from "@cloudvault/settings";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import InputField from "@/components/shared/input-field";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";

export default function ChatModelField() {
  const { control } = useFormContext<AppSettings["chat"]>();
  const provider = useWatch({ control, name: "provider" });
  const { data } = useAdminSettings();
  const defaultModel = data?.chatProviders.find(
    (item) => item.id === provider,
  )?.defaultModel;

  return (
    <InputField
      name="model"
      label="Model"
      placeholder={defaultModel ?? "Model ID"}
      description={
        defaultModel
          ? `The server's default for this provider is ${defaultModel}.`
          : "The provider's model ID."
      }
      autoComplete="off"
    />
  );
}
