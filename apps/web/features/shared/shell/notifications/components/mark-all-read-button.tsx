"use client";

import { Button } from "@cloudvault/ui/components/button";
import { CheckCheckIcon } from "lucide-react";
import { useMarkAllNotificationsRead } from "../hooks/use-mark-all-notifications-read";
import { useUnreadNotificationsCount } from "../hooks/use-unread-notifications-count";

export default function MarkAllReadButton() {
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();
  const { mutate, isPending } = useMarkAllNotificationsRead();

  if (unreadCount === 0) return null;

  return (
    <Button
      variant="ghost"
      size="xs"
      disabled={isPending}
      onClick={() => mutate()}
      className="-me-2 text-muted-foreground"
    >
      <CheckCheckIcon />
      Mark all as read
    </Button>
  );
}
