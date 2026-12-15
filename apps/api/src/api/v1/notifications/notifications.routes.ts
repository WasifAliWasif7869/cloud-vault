import { Router } from "express";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import * as notificationsController from "./notifications.controller.js";
import * as notificationsSchema from "./notifications.schema.js";

export const notificationsRouter: Router = Router();

notificationsRouter.get(
  "/",
  validateSchema(notificationsSchema.listNotificationsSchema),
  notificationsController.listMyNotifications,
);
notificationsRouter.get("/unread-count", notificationsController.getMyUnreadCount);
notificationsRouter.post("/read-all", notificationsController.markAllMyNotificationsRead);
notificationsRouter.patch(
  "/:notificationId",
  validateSchema(notificationsSchema.markNotificationSchema),
  notificationsController.markMyNotification,
);
