import type { AppSettings } from "@cloudvault/settings";
import type {
  NotificationChannel,
  NotificationEventDefinition,
} from "@/features/shared/types/settings";

export type NotificationDefaultsTable = AppSettings["notificationDefaults"];

const CHANNELS: NotificationChannel[] = ["email", "inApp"];

const withRequired = (
  event: NotificationEventDefinition,
  value: Record<NotificationChannel, boolean>,
) => ({
  email: event.required.includes("email") || value.email,
  inApp: event.required.includes("inApp") || value.inApp,
});

export const toCodeDefaultsTable = (
  events: NotificationEventDefinition[],
): NotificationDefaultsTable =>
  Object.fromEntries(
    events.map((event) => [event.id, withRequired(event, event.defaults)]),
  );

export const toNotificationTable = (
  events: NotificationEventDefinition[],
  saved: NotificationDefaultsTable,
): NotificationDefaultsTable =>
  Object.fromEntries(
    events.map((event) => [
      event.id,
      withRequired(event, { ...event.defaults, ...saved[event.id] }),
    ]),
  );

export const toNotificationDiff = (
  events: NotificationEventDefinition[],
  table: NotificationDefaultsTable,
): NotificationDefaultsTable =>
  Object.fromEntries(
    events
      .filter((event) =>
        CHANNELS.some(
          (channel) =>
            !event.required.includes(channel) &&
            table[event.id]?.[channel] !== event.defaults[channel],
        ),
      )
      .map((event) => [event.id, withRequired(event, table[event.id])]),
  );
