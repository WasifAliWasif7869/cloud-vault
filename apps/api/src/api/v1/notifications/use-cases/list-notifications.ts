import type { QueryFilter } from "mongoose";
import { NOTIFICATION_PAGE_SIZE } from "../../../../config/constants.js";
import NotificationModel, { type NotificationModelType } from "../../../../db/models/notification.model.js";
import type { ListNotificationsParams } from "../notifications.schema.js";
import { serializeNotificationForClient } from "../notifications.serializer.js";

export const countUnreadNotifications = (userId: string) => NotificationModel.countDocuments({ userId, readAt: null });

export const listNotifications = async (userId: string, params: ListNotificationsParams) => {
  const filter: QueryFilter<NotificationModelType> = { userId };
  if (params.filter !== "all") filter.readAt = null;
  if (params.category && params.category !== "all") filter.category = params.category;
  if (params.before) filter.lastEventAt = { $lt: new Date(params.before) };

  const [rows, unreadCount] = await Promise.all([
    NotificationModel.find(filter)
      .sort({ lastEventAt: -1 })
      .limit(NOTIFICATION_PAGE_SIZE + 1)
      .lean(),
    countUnreadNotifications(userId),
  ]);

  const hasMore = rows.length > NOTIFICATION_PAGE_SIZE;
  const notifications = rows.slice(0, NOTIFICATION_PAGE_SIZE).map(serializeNotificationForClient);
  const nextCursor = hasMore ? (notifications.at(-1)?.createdAt ?? null) : null;

  return { notifications, nextCursor, unreadCount };
};
