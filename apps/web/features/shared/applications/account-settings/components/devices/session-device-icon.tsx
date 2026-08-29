import IconChip from "@/components/shared/icon-chip";
import type { UserSession } from "../../hooks/use-get-sessions";
import { DEFAULT_DEVICE_ICON, DEVICE_ICONS } from "../../lib/sessions";

export default function SessionDeviceIcon({
  session,
}: {
  session: UserSession;
}) {
  const type = session.deviceDetails.device?.type;
  const DeviceIcon = (type && DEVICE_ICONS[type]) || DEFAULT_DEVICE_ICON;

  return (
    <IconChip tone={session.isCurrentSession ? "brand" : "neutral"}>
      <DeviceIcon />
    </IconChip>
  );
}
