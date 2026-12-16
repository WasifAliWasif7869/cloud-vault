import { PopoverTitle } from "@cloudvault/ui/components/popover";
import MarkAllReadButton from "./mark-all-read-button";

export default function NotificationsHeader() {
  return (
    <div className="flex h-10 items-end justify-between gap-3 px-4">
      <PopoverTitle className="text-sm font-semibold text-foreground-strong">
        Notifications
      </PopoverTitle>
      <MarkAllReadButton />
    </div>
  );
}
