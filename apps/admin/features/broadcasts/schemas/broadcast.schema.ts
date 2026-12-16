import { NOTIFICATION_TONES_FOR_BROADCAST } from "@cloudvault/settings";
import { z } from "zod/v4";
import { BROADCAST_AUDIENCES } from "../lib/broadcasts";

export const broadcastSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Add a title")
    .max(120, "Keep the title under 120 characters"),
  message: z
    .string()
    .trim()
    .min(1, "Write a message")
    .max(1000, "Keep the message under 1,000 characters"),
  tone: z.enum(NOTIFICATION_TONES_FOR_BROADCAST),
  audience: z.enum(BROADCAST_AUDIENCES),
});

export type BroadcastFormValues = z.infer<typeof broadcastSchema>;
