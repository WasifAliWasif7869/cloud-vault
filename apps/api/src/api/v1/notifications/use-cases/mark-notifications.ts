import mongoose from "mongoose";
import NotificationModel from "../../../../db/models/notification.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { notifyNotificationsChanged } from "../notifications.shared.js";

export const markNotification = async (userId: string, notificationId: string, read: boolean) => {
  if (!mongoose.isValidObjectId(notificationId)) throw AppError.notFound("Notification not found");
  const result = await NotificationModel.updateOne(
    { _id: notificationId, userId },
    { $set: { readAt: read ? new Date() : null } },
  );
  if (!result.matchedCount) throw AppError.notFound("Notification not found");
  notifyNotificationsChanged(userId);
};

export const markAllNotificationsRead = async (userId: string) => {
  const { modifiedCount } = await NotificationModel.updateMany(
    { userId, readAt: null },
    { $set: { readAt: new Date() } },
  );
  if (modifiedCount) notifyNotificationsChanged(userId);
  return modifiedCount;
};
