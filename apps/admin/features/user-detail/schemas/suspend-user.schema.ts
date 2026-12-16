import { z } from "zod/v4";

export const suspendUserSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Give a reason. It's saved in the audit log.")
    .max(500, "Keep the reason under 500 characters"),
});

export type SuspendUserFormValues = z.infer<typeof suspendUserSchema>;
