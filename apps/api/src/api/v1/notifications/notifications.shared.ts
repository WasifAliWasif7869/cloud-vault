import { NOTIFICATION_EVENTS, type NotificationEvent } from "../../../config/notifications.js";
import NotificationModel, {
  type NotificationAction,
  type NotificationStatus,
  type NotificationTone,
} from "../../../db/models/notification.model.js";
import { emitNotification, emitNotificationsChanged } from "../../../types/socket.js";
import { serializeNotificationForClient } from "./notifications.serializer.js";

export type InboxNotification = {
  title: string;
  message: string;
  tone: NotificationTone;
  key?: string;
  documentId?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  status?: NotificationStatus | null;
  action?: NotificationAction | null;
};

const notificationFields = (event: NotificationEvent, inbox: InboxNotification) => ({
  event,
  category: NOTIFICATION_EVENTS[event].category,
  title: inbox.title,
  message: inbox.message,
  tone: inbox.tone,
  documentId: inbox.documentId ?? null,
  fileName: inbox.fileName ?? null,
  mimeType: inbox.mimeType ?? null,
  status: inbox.status ?? null,
  action: inbox.action ?? null,
  lastEventAt: new Date(),
  readAt: null,
});

export const saveInboxNotification = async (userId: string, event: NotificationEvent, inbox: InboxNotification) => {
  const fields = notificationFields(event, inbox);
  const notification = inbox.key
    ? await NotificationModel.findOneAndUpdate(
        { userId, key: inbox.key },
        { $set: fields },
        { upsert: true, returnDocument: "after", lean: true },
      )
    : (await NotificationModel.create({ userId, ...fields })).toObject();
  if (notification) emitNotification(userId, serializeNotificationForClient(notification));
};

export const settleInboxNotification = async (
  userId: string,
  key: string,
  event: NotificationEvent,
  inbox: InboxNotification,
) => {
  const notification = await NotificationModel.findOneAndUpdate(
    { userId, key },
    { $set: notificationFields(event, inbox) },
    { returnDocument: "after", lean: true },
  );
  if (notification) emitNotification(userId, serializeNotificationForClient(notification));
};

export const notifyNotificationsChanged = (userId: string) => emitNotificationsChanged(userId);
