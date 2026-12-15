"use client";

import EmptyState from "@/components/shared/empty-state";
import ErrorFallback from "@/components/shared/error-fallback";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { BellIcon, CheckCheckIcon } from "lucide-react";
import { useNotifications } from "../hooks/use-notifications";
import NotificationAction from "./notification-action";
import NotificationRow from "./notification-row";
import NotificationsSkeleton from "./notifications-skeleton";

export default function NotificationList() {
  const filter = useNotificationsPanel((state) => state.filter);
  const { data, isPending, isError, error, refetch } = useNotifications();

  if (isPending) return <NotificationsSkeleton />;

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-6">
        <ErrorFallback error={error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (data.notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-10">
        {filter === "unread" ? (
          <EmptyState
            icon={<CheckCheckIcon />}
            tone="success"
            title="You're all caught up"
            description="New updates about your files and account will appear here."
          />
        ) : (
          <EmptyState
            icon={<BellIcon />}
            tone="neutral"
            title="No notifications yet"
            description="Read notifications are kept for 30 days."
          />
        )}
      </div>
    );
  }

  return (
    <ul className="flex min-h-0 flex-col gap-0.5 overflow-y-auto p-1.5">
      {data.notifications.map((notification) => (
        <NotificationRow key={notification.id} notification={notification}>
          <NotificationAction notification={notification} />
        </NotificationRow>
      ))}
    </ul>
  );
}
