import z from "zod";
import { NOTIFICATION_CATEGORIES } from "../../../config/notifications.js";

const CATEGORY_IDS = NOTIFICATION_CATEGORIES.map(({ id }) => id);

export const listNotificationsSchema = z.object({
  filter: z.enum(["unread", "all"], { error: "filter must be unread or all" }).optional(),
  category: z
    .enum(["all", ...CATEGORY_IDS], { error: `category must be one of all, ${CATEGORY_IDS.join(", ")}` })
    .optional(),
  before: z.iso.datetime({ error: "before must be an ISO date" }).optional(),
});
export type ListNotificationsParams = z.infer<typeof listNotificationsSchema>;

export const markNotificationSchema = z.object({
  read: z.boolean("read must be a boolean"),
});
export type MarkNotificationParams = z.infer<typeof markNotificationSchema>;
