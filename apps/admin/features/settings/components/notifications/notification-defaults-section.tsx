"use client";

import { appSettingsSchema } from "@cloudvault/settings";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useForm } from "react-hook-form";
import { FormProvider } from "@/components/shared/form";
import SectionCard from "@/components/shared/section-card";
import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import { useUpdateSettings } from "@/features/shared/hooks/use-update-settings";
import {
  toNotificationDiff,
  toNotificationTable,
  type NotificationDefaultsTable,
} from "../../lib/notification-defaults";
import SectionFormFooter from "../section-form-footer";
import NotificationCategoryTable from "./notification-category-table";

export default function NotificationDefaultsSection() {
  const { data } = useAdminSettings();
  const { mutate, isPending } = useUpdateSettings();
  const form = useForm<NotificationDefaultsTable>({
    resolver: standardSchemaResolver(
      appSettingsSchema.shape.notificationDefaults,
    ),
    values: data
      ? toNotificationTable(
          data.notificationEvents,
          data.settings.notificationDefaults,
        )
      : undefined,
  });

  function onSubmit(table: NotificationDefaultsTable) {
    if (!data) return;
    mutate({
      section: "notificationDefaults",
      value: toNotificationDiff(data.notificationEvents, table),
    });
  }

  return (
    <SectionCard
      title="Notification defaults"
      description="What new and existing users get unless they've changed it themselves. Locked channels always send."
    >
      <FormProvider
        form={form}
        onSubmit={form.handleSubmit(onSubmit)}
        disabled={isPending}
        isPending={isPending}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-3 xl:grid-cols-2">
          {data?.notificationCategories.map((category) => (
            <NotificationCategoryTable key={category.id} category={category} />
          ))}
        </div>
        <SectionFormFooter section="notificationDefaults" />
      </FormProvider>
    </SectionCard>
  );
}
