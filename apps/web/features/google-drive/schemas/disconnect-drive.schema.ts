import { z } from "zod/v4";

export const disconnectDriveSchema = z.object({
  confirmation: z
    .string()
    .refine((value): boolean => value === "delete", 'Type "delete" to confirm'),
});
export type DisconnectDriveFormValues = z.infer<typeof disconnectDriveSchema>;
