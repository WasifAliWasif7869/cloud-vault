"use client";

import { Tabs, TabsList, TabsTrigger } from "@cloudvault/ui/components/tabs";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { useUnreadNotificationsCount } from "../hooks/use-unread-notifications-count";
import {
  NOTIFICATION_FILTERS,
  type NotificationFilter,
} from "../lib/notifications";

export default function NotificationFilterTabs() {
  const filter = useNotificationsPanel((state) => state.filter);
  const setFilter = useNotificationsPanel((state) => state.setFilter);
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();

  return (
    <Tabs
      value={filter}
      onValueChange={(value) => setFilter(value as NotificationFilter)}
    >
      <TabsList variant="line" className="h-auto gap-4 p-0">
        {NOTIFICATION_FILTERS.map(({ id, label }) => (
          <TabsTrigger
            key={id}
            value={id}
            className="-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 border-transparent py-2 text-xs font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-out-quad hover:text-foreground data-active:border-primary data-active:text-foreground-strong"
          >
            {label}
            {id === "unread" && unreadCount > 0 && (
              <span className="rounded-full bg-muted px-1.5 text-[10px] leading-4 tabular-nums">
                {unreadCount}
              </span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
