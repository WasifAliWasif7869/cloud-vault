import crypto from "node:crypto";
import type { JobsOptions } from "bullmq";
import { type NotificationEvent, resolveNotificationChannels } from "../../config/notifications.js";
import UserModel from "../../db/models/user.model.js";
import { queueEmail } from "../../queues/send-email.js";
import { emitNotification, type NotificationPayload } from "../../types/socket.js";
import type { SendEmailPayload } from "../emails/email-templates.js";
import { tryFn } from "../global-functions.js";

export type NotificationRecipient = { name: string; email: string };

type NotifyUserInput = {
  userId: string;
  event: NotificationEvent;
  email?: (recipient: NotificationRecipient) => SendEmailPayload;
  emailOptions?: JobsOptions;
  inApp?: Pick<NotificationPayload, "title" | "message" | "tone">;
};

/**
 * Delivers an event on every channel the user has enabled for it. Failures are logged, never thrown,
 * so a notification can't break the action that triggered it.
 */
export const notifyUser = async ({ userId, event, email, emailOptions, inApp }: NotifyUserInput) => {
  const [error] = await tryFn(async () => {
    const user = await UserModel.findById(userId).select("name email notificationPreferences").lean();
    if (!user) return;

    const channels = resolveNotificationChannels(user.notificationPreferences, event);
    if (channels.inApp && inApp) {
      emitNotification(userId, { id: crypto.randomUUID(), event, ...inApp, createdAt: Date.now() });
    }
    if (channels.email && email) {
      await queueEmail(email({ name: user.name, email: user.email }), emailOptions);
    }
  });
  if (error) console.error(`Failed to send "${event}" notification to user ${userId}:`, error);
};
