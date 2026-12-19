import { z } from "zod/v4";
import { BYTE_UNITS } from "@/features/shared/lib/bytes";

const wholeNumber = z.string().trim().regex(/^\d+$/, "Enter a whole number");

const deviceCount = z
  .string()
  .trim()
  .regex(/^[1-9]\d*$/, "Allow at least 1 device")
  .refine((value) => Number(value) <= 100, "Allow at most 100 devices");

const bytes = z.object({
  amount: z
    .string()
    .trim()
    .regex(/^\d+(\.\d+)?$/, "Enter a size like 5 or 2.5"),
  unit: z.enum(BYTE_UNITS),
});

const quota = z
  .object({ amount: z.string().trim(), unlimited: z.boolean() })
  .refine((value) => value.unlimited || /^\d+$/.test(value.amount), {
    message: "Enter a whole number, or turn on Unlimited",
    path: ["amount"],
  });

export const planFormSchema = z.object({
  name: z.string().trim().min(1, "Give the plan a name").max(40),
  tagline: z.string().trim().max(120, "Keep the tagline under 120 characters"),
  enabled: z.boolean(),
  price: z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number of rupees, like 500"),
  limits: z.object({
    storageBytes: bytes,
    maxFileBytes: bytes,
    driveConnections: wholeNumber,
    maxSessions: deviceCount,
    aiMessagesPerDay: quota,
    imageGenerationsPerDay: quota,
    smartSearchesPerDay: quota,
    dictationsPerDay: quota,
    chatAttachmentsPerMessage: wholeNumber,
    trashRetentionDays: wholeNumber,
    browser: z.boolean(),
  }),
  extraHighlights: z
    .array(
      z.object({
        text: z
          .string()
          .trim()
          .min(1, "Write something or remove this line")
          .max(120, "Keep it under 120 characters"),
      }),
    )
    .max(8, "Up to 8 extra highlights"),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;
