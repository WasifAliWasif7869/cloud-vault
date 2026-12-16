"use client";

import { Switch } from "@cloudvault/ui/components/switch";
import { Controller } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import Hint from "@/components/shared/hint";
import type {
  NotificationChannel,
  NotificationEventDefinition,
} from "@/features/shared/types/settings";

const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  email: "email",
  inApp: "in-app",
};

export default function NotificationDefaultSwitch({
  event,
  channel,
}: {
  event: NotificationEventDefinition;
  channel: NotificationChannel;
}) {
  const { control, disabled } = useFormContext();
  const required = event.required.includes(channel);

  const toggle = (
    <Controller
      control={control}
      name={`${event.id}.${channel}`}
      render={({ field }) => (
        <Switch
          checked={required || !!field.value}
          disabled={disabled || required}
          aria-label={`${event.title} ${CHANNEL_LABELS[channel]} by default`}
          onCheckedChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  );

  if (!required) return toggle;

  return (
    <Hint label="Always on so people can't miss account-critical alerts">
      <span className="inline-flex">{toggle}</span>
    </Hint>
  );
}
