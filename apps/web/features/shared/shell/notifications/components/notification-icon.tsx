import FileTypeIcon from "@/components/icons/files-cons/file-type-icon";
import IconChip from "@/components/shared/icon-chip";
import { resolveFileType } from "@/features/shared/common/documents/file-type-icon/file-type";
import { cn } from "@/lib/utils";
import {
  type AppNotification,
  NOTIFICATION_TONE_CHIP,
  NOTIFICATION_TONE_ICON,
} from "../lib/notifications";

export default function NotificationIcon({
  notification,
}: {
  notification: AppNotification;
}) {
  const ToneIcon = NOTIFICATION_TONE_ICON[notification.tone];

  if (!notification.fileName) {
    return (
      <IconChip
        tone={NOTIFICATION_TONE_CHIP[notification.tone]}
        className="size-8 [&>svg]:size-4"
      >
        <ToneIcon />
      </IconChip>
    );
  }

  const { category, label, tone } = resolveFileType({
    name: notification.fileName,
    mimeType: notification.mimeType,
  });

  return (
    <span className="relative size-8 shrink-0">
      <FileTypeIcon
        category={category}
        label={label}
        className={cn("size-8", tone)}
      />
      <span
        data-tone={notification.tone}
        className="absolute -right-1 -bottom-1 grid size-3.5 place-items-center rounded-full bg-popover text-info-text ring-2 ring-popover data-[tone=error]:text-destructive-text data-[tone=success]:text-success-text data-[tone=warning]:text-warning-text [&>svg]:size-3.5"
      >
        <ToneIcon />
      </span>
    </span>
  );
}
