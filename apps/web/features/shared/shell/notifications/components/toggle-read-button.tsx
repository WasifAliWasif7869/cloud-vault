"use client";

import Hint from "@/components/shared/hint";
import { Button } from "@cloudvault/ui/components/button";
import { CircleDotIcon, CircleIcon } from "lucide-react";
import { useMarkNotification } from "../hooks/use-mark-notification";
import type { AppNotification } from "../lib/notifications";

export default function ToggleReadButton({
  notification,
}: {
  notification: AppNotification;
}) {
  const { mutate, isPending } = useMarkNotification();
  const isUnread = !notification.readAt;
  const label = isUnread ? "Mark as read" : "Mark as unread";

  return (
    <Hint label={label} side="left">
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={label}
        disabled={isPending}
        onClick={() => mutate({ id: notification.id, read: isUnread })}
        className="absolute top-2 right-2 opacity-0 group-focus-within/notification:opacity-100 group-hover/notification:opacity-100 focus-visible:opacity-100"
      >
        {isUnread ? <CircleIcon /> : <CircleDotIcon />}
      </Button>
    </Hint>
  );
}
