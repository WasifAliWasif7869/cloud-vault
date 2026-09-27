import {
  DEFAULT_DEVICE_ICON,
  DEVICE_ICONS,
} from "@/features/shared/applications/account-settings/lib/sessions";
import type { ActivityItem } from "../hooks/use-get-activity";
import { getContextLabel } from "../lib/activity";

export default function ActivityContext({
  activity,
}: {
  activity: ActivityItem;
}) {
  const label = getContextLabel(activity.context);
  if (!label) return null;

  const type = activity.context.deviceType;
  const DeviceIcon = (type && DEVICE_ICONS[type]) || DEFAULT_DEVICE_ICON;

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <DeviceIcon aria-hidden className="size-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}
