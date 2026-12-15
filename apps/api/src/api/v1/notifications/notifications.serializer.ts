import type { NotificationModelType } from "../../../db/models/notification.model.js";

export const serializeNotificationForClient = (notification: NotificationModelType) => ({
  id: notification._id.toString(),
  event: notification.event,
  category: notification.category,
  title: notification.title,
  message: notification.message,
  tone: notification.tone,
  documentId: notification.documentId ?? null,
  fileName: notification.fileName ?? null,
  mimeType: notification.mimeType ?? null,
  status: notification.status ?? null,
  action: notification.action ?? null,
  createdAt: notification.lastEventAt.toISOString(),
  readAt: notification.readAt?.toISOString() ?? null,
});

export type ClientNotification = ReturnType<typeof serializeNotificationForClient>;
