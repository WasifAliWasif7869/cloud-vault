import { z } from "zod/v4";
import { MAX_MESSAGE_LENGTH } from "../lib/chat";

export const messageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(MAX_MESSAGE_LENGTH, "Keep it under 20,000 characters"),
});

export type MessageFormValues = z.infer<typeof messageSchema>;
