"use client";

import { Badge } from "@cloudvault/ui/components/badge";
import { useWatch } from "react-hook-form";
import { useFormContext } from "@/components/shared/form";
import type { NotificationEventDefinition } from "@/features/shared/types/settings";
import type { NotificationDefaultsTable } from "../../lib/notification-defaults";
import NotificationDefaultSwitch from "./notification-default-switch";

const CHANNEL_COLUMN = "flex w-14 shrink-0 justify-center";
const onOff = (value: boolean) => (value ? "on" : "off");

export default function NotificationEventRow({
  event,
}: {
  event: NotificationEventDefinition;
}) {
  const { control } = useFormContext<NotificationDefaultsTable>();
  const value = useWatch({ control, name: event.id });
  const isChanged =
    !!value &&
    (value.email !== event.defaults.email ||
      value.inApp !== event.defaults.inApp);

  return (
    <li className="flex items-center gap-3 p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2 text-sm text-foreground">
          {event.title}
          {isChanged && <Badge variant="info">Changed</Badge>}
        </span>
        <span className="text-xs text-muted-foreground">
          {event.description}
        </span>
        <span className="text-xs text-muted-foreground/80">
          Default: email {onOff(event.defaults.email)}, in-app{" "}
          {onOff(event.defaults.inApp)}
        </span>
      </div>
      <div className={CHANNEL_COLUMN}>
        <NotificationDefaultSwitch event={event} channel="email" />
      </div>
      <div className={CHANNEL_COLUMN}>
        <NotificationDefaultSwitch event={event} channel="inApp" />
      </div>
    </li>
  );
}
