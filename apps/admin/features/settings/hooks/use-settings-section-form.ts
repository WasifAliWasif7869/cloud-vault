import {
  appSettingsSchema,
  type AppSettings,
} from "@cloudvault/settings";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useForm, type FieldValues, type Resolver } from "react-hook-form";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { useUpdateSettings } from "@/features/shared/hooks/use-update-settings";
import type { EditableSection } from "../lib/settings";

type SectionSchema = Parameters<typeof standardSchemaResolver>[0];

export const useSettingsSectionForm = <S extends EditableSection>(
  section: S,
) => {
  type Values = AppSettings[S] & FieldValues;
  const { data } = useAdminSettings();
  const { mutate, isPending } = useUpdateSettings();
  const form = useForm<Values>({
    resolver: standardSchemaResolver(
      appSettingsSchema.shape[section] as SectionSchema,
    ) as unknown as Resolver<Values>,
    values: data?.settings[section] as Values | undefined,
  });

  const onSubmit = (value: Values) => mutate({ section, value });

  return { form, onSubmit, isPending };
};
