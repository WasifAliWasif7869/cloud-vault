import { z } from "zod/v4";
import { BYTE_UNITS } from "@/features/shared/lib/bytes";

const optionalWhole = z
  .string()
  .trim()
  .regex(/^\d*$/, "Use a whole number, or leave it empty");

const optionalAmount = z
  .string()
  .trim()
  .regex(/^(\d+(\.\d+)?)?$/, "Use a number like 5 or 2.5, or leave it empty");

const bytes = z.object({ amount: optionalAmount, unit: z.enum(BYTE_UNITS) });
const quota = z.object({ amount: optionalWhole, unlimited: z.boolean() });

export const limitOverridesSchema = z.object({
  storageBytes: bytes,
  maxFileBytes: bytes,
  driveConnections: optionalWhole,
  aiMessagesPerDay: quota,
  imageGenerationsPerDay: quota,
  smartSearchesPerDay: quota,
  dictationsPerDay: quota,
  chatAttachmentsPerMessage: optionalWhole,
  trashRetentionDays: optionalWhole,
  browser: z.enum(["inherit", "on", "off"]),
});

export type LimitOverridesFormValues = z.infer<typeof limitOverridesSchema>;
