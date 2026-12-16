import { z } from "zod/v4";

export const createMessageSchema = (maxLength: number) =>
  z.object({
    content: z
      .string()
      .trim()
      .min(1, "Write a message first")
      .max(
        maxLength,
        `Keep it under ${maxLength.toLocaleString("en-US")} characters`,
      ),
  });

export type MessageFormValues = z.infer<ReturnType<typeof createMessageSchema>>;
