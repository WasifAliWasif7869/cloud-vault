import type { Request, Response } from "express";
import type { ListNotificationsParams, MarkNotificationParams } from "./notifications.schema.js";
import { countUnreadNotifications, listNotifications } from "./use-cases/list-notifications.js";
import { markAllNotificationsRead, markNotification } from "./use-cases/mark-notifications.js";

export const listMyNotifications = async (req: Request, res: Response) => {
  const result = await listNotifications(req.user._id, req.body as ListNotificationsParams);
  return res.ok({ message: "Notifications Fetched Successfully!!", ...result });
};

export const getMyUnreadCount = async (req: Request, res: Response) => {
  const unreadCount = await countUnreadNotifications(req.user._id);
  return res.ok({ message: "Unread Count Fetched Successfully!!", unreadCount });
};

export const markMyNotification = async (req: Request, res: Response) => {
  const { read } = req.body as MarkNotificationParams;
  await markNotification(req.user._id, req.params.notificationId as string, read);
  return res.ok({ message: "Notification Updated Successfully" });
};

export const markAllMyNotificationsRead = async (req: Request, res: Response) => {
  const updated = await markAllNotificationsRead(req.user._id);
  return res.ok({ message: "Notifications Marked As Read", updated });
};
