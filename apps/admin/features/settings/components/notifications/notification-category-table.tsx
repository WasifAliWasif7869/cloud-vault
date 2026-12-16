"use client";

import { useAdminSettings } from "@/features/shared/hooks/use-admin-settings";
import NotificationEventRow from "./notification-event-row";

const CHANNEL_COLUMN = "flex w-14 shrink-0 justify-center";

export default function NotificationCategoryTable({
  category,
}: {
  category: { id: string; title: string; description: string };
}) {
  const { data } = useAdminSettings();
  const events =
    data?.notificationEvents.filter((event) => event.category === category.id) ??
    [];

  return (
    <section className="flex flex-col self-start rounded-lg border border-border bg-muted/40">
      <header className="flex items-end gap-3 border-b border-border p-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-sm font-medium text-foreground-strong">
            {category.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {category.description}
          </span>
        </div>
        <span className={`${CHANNEL_COLUMN} text-xs text-muted-foreground`}>
          Email
        </span>
        <span className={`${CHANNEL_COLUMN} text-xs text-muted-foreground`}>
          In-app
        </span>
      </header>
      <ul className="flex flex-col divide-y divide-border">
        {events.map((event) => (
          <NotificationEventRow key={event.id} event={event} />
        ))}
      </ul>
    </section>
  );
}
