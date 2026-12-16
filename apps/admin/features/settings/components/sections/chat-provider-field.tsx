"use client";

import SelectField from "@/components/shared/select-field";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";

export default function ChatProviderField() {
  const { data } = useAdminSettings();
  const options =
    data?.chatProviders.map((provider) => ({
      value: provider.id,
      label: provider.label,
      hint: provider.configured
        ? `Default model: ${provider.defaultModel ?? "none"}`
        : "No API key on the server",
      disabled: !provider.configured,
    })) ?? [];

  return (
    <SelectField
      name="provider"
      label="Provider"
      options={options}
      description="Only providers with an API key on the server can be picked."
      className="w-full"
    />
  );
}
