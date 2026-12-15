"use client";

import { formatDate, formatRelativeTime } from "@/lib/date";
import type { PropsWithChildren } from "react";
import { useMarkNotification } from "../hooks/use-mark-notification";
import type { AppNotification } from "../lib/notifications";
import NotificationIcon from "./notification-icon";
import ToggleReadButton from "./toggle-read-button";

export default function NotificationRow({
  notification,
  children,
}: PropsWithChildren<{ notification: AppNotification }>) {
  const { mutate } = useMarkNotification();
  const isUnread = !notification.readAt;

  return (
    <li
      data-unread={isUnread || undefined}
      className="group/notification relative flex gap-3 rounded-lg py-2.5 ps-4 pe-3 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-accent/60"
      onClick={(e) => {
        if (!isUnread || (e.target as Element).closest("button")) return;
        mutate({ id: notification.id, read: true });
      }}
    >
      <span
        aria-hidden
        className="absolute top-5 left-1.5 size-1.5 rounded-full bg-primary opacity-0 group-data-unread/notification:opacity-100"
      />
      <NotificationIcon notification={notification} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate text-[13px] text-foreground group-data-unread/notification:font-semibold group-data-unread/notification:text-foreground-strong">
            {notification.title}
            {isUnread && <span className="sr-only"> (unread)</span>}
          </span>
          <time
            dateTime={notification.createdAt}
            title={formatDate(notification.createdAt, "MMM d, yyyy, h:mm a")}
            className="shrink-0 text-[11px] text-muted-foreground transition-opacity duration-(--duration-fast) group-focus-within/notification:opacity-0 group-hover/notification:opacity-0"
          >
            {formatRelativeTime(notification.createdAt)}
          </time>
        </div>
        <p className="line-clamp-2 text-xs text-pretty wrap-anywhere text-muted-foreground">
          {notification.message}
        </p>
        <div className="mt-1.5 empty:hidden">{children}</div>
      </div>
      <ToggleReadButton notification={notification} />
    </li>
  );
}
