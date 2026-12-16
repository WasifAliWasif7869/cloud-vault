"use client";

import Hint from "@/components/shared/hint";
import { Switch } from "@cloudvault/ui/components/switch";
import type {
  NotificationChannel,
  NotificationEventSetting,
} from "../../hooks/use-notification-preferences";
import { useUpdateNotificationPreference } from "../../hooks/use-notification-preferences";

const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  email: "email",
  inApp: "in-app",
};

export default function NotificationChannelSwitch({
  setting,
  channel,
}: {
  setting: NotificationEventSetting;
  channel: NotificationChannel;
}) {
  const { mutate } = useUpdateNotificationPreference();
  const { enabled, required } = setting.channels[channel];

  const control = (
    <Switch
      checked={enabled}
      disabled={required}
      aria-label={`${setting.title} ${CHANNEL_LABELS[channel]} notifications`}
      onCheckedChange={(checked) =>
        mutate({ event: setting.id, channel, enabled: checked })
      }
    />
  );

  if (!required) return control;

  return (
    <Hint label="Always on to keep your account secure">
      <span className="inline-flex">{control}</span>
    </Hint>
  );
}
