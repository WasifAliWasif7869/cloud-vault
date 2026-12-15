import {
  isChannelRequired,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_EVENT_IDS,
  NOTIFICATION_EVENTS,
  type NotificationPreferences,
  resolveNotificationChannels,
} from "../../../../config/notifications.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const buildNotificationSettings = (preferences: NotificationPreferences | null | undefined) =>
  NOTIFICATION_CATEGORIES.map((category) => ({
    ...category,
    events: NOTIFICATION_EVENT_IDS.filter((event) => NOTIFICATION_EVENTS[event].category === category.id).map(
      (event) => {
        const enabled = resolveNotificationChannels(preferences, event);
        const { title, description } = NOTIFICATION_EVENTS[event];
        return {
          id: event,
          title,
          description,
          channels: Object.fromEntries(
            NOTIFICATION_CHANNELS.map((channel) => [
              channel,
              { enabled: enabled[channel], required: isChannelRequired(event, channel) },
            ]),
          ),
        };
      },
    ),
  }));

export const getNotificationPreferences = async (userId: string) => {
  const user = await UserModel.findById(userId).select("notificationPreferences").lean();
  if (!user) throw AppError.notFound("User not found");
  return buildNotificationSettings(user.notificationPreferences);
};
