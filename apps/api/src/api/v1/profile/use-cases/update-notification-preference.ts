import { isChannelRequired, NOTIFICATION_EVENTS } from "../../../../config/notifications.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { invalidateCachedUser } from "../../../../redis/user-cache.js";
import type { NotificationPreferenceValues } from "../profile.schema.js";
import { buildNotificationSettings } from "./get-notification-preferences.js";

export const updateNotificationPreference = async (
  userId: string,
  { event, channel, enabled }: NotificationPreferenceValues,
) => {
  if (!enabled && isChannelRequired(event, channel)) {
    throw AppError.badRequest(`${NOTIFICATION_EVENTS[event].title} alerts can't be turned off for this channel.`);
  }

  const user = await UserModel.findByIdAndUpdate(
    userId,
    { $set: { [`notificationPreferences.${event}.${channel}`]: enabled } },
    { new: true, lean: true },
  ).select("notificationPreferences");
  if (!user) throw AppError.notFound("User not found");

  await invalidateCachedUser(userId);
  return buildNotificationSettings(user.notificationPreferences);
};
