"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@cloudvault/ui/components/popover";
import NotificationsPanel from "@/features/shared/shell/notifications";
import { useUnreadNotificationsCount } from "@/features/shared/shell/notifications/hooks/use-unread-notifications-count";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { BellDotIcon, BellIcon } from "lucide-react";

const MAX_BADGE_COUNT = 99;

export default function NotificationsButton() {
  const open = useNotificationsPanel((state) => state.open);
  const setOpen = useNotificationsPanel((state) => state.setOpen);
  const { data: unreadCount = 0 } = useUnreadNotificationsCount();
  const label =
    unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-tour="notifications"
        aria-label={label}
        className="relative flex h-5 items-center gap-1 rounded-full px-1.5 transition-colors duration-(--duration-fast) ease-out-quad hover:bg-chrome-control data-popup-open:bg-chrome-control-hover [&>svg]:size-3.5"
      >
        {unreadCount > 0 ? <BellDotIcon /> : <BellIcon />}
        {unreadCount > 0 && (
          <span className="min-w-3.5 rounded-full bg-primary px-1 text-center text-[10px] leading-3.5 font-semibold text-primary-foreground tabular-nums">
            {Math.min(unreadCount, MAX_BADGE_COUNT)}
            {unreadCount > MAX_BADGE_COUNT && "+"}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="max-h-[min(36rem,var(--available-height))] w-[24rem] max-w-[calc(100vw-1rem)] gap-0 overflow-hidden rounded-xl p-0"
      >
        <NotificationsPanel />
      </PopoverContent>
    </Popover>
  );
}
