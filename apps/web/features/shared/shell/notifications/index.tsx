"use client";

import NotificationCategoryMenu from "./components/notification-category-menu";
import NotificationFilterTabs from "./components/notification-filter-tabs";
import NotificationList from "./components/notification-list";
import NotificationsHeader from "./components/notifications-header";

export default function NotificationsPanel() {
  return (
    <div className="flex min-h-0 flex-col">
      <NotificationsHeader />
      <div className="flex items-center justify-between gap-2 border-b px-4">
        <NotificationFilterTabs />
        <NotificationCategoryMenu />
      </div>
      <NotificationList />
    </div>
  );
}
