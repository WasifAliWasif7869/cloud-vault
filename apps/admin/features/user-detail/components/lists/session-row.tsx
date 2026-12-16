import IconChip from "@/components/shared/icon-chip";
import { formatDate, formatRelativeTime } from "@/lib/date";
import {
  DEFAULT_DEVICE_ICON,
  DEVICE_ICONS,
  getBrowserLabel,
  getDeviceName,
  getLocationLabel,
} from "../../lib/sessions";
import type { UserSession } from "../../lib/types";

export default function SessionRow({ session }: { session: UserSession }) {
  const type = session.deviceDetails.device?.type;
  const DeviceIcon = (type && DEVICE_ICONS[type]) || DEFAULT_DEVICE_ICON;

  return (
    <li className="flex items-start gap-3 py-2.5">
      <IconChip tone="neutral" size="sm">
        <DeviceIcon />
      </IconChip>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-foreground-strong">
            {getDeviceName(session.deviceDetails)}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            Active {formatRelativeTime(session.lastActivityAt)}
          </span>
        </div>
        <span className="truncate text-xs text-muted-foreground">
          {getBrowserLabel(session.deviceDetails)}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {[
            getLocationLabel(session),
            session.deviceDetails.ip,
            `Signed in ${formatDate(session.createdAt, "MMM d, yyyy, h:mm a")}`,
          ]
            .filter(Boolean)
            .join(" • ")}
        </span>
      </div>
    </li>
  );
}
