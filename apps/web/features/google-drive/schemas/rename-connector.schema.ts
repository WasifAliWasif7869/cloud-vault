import { z } from "zod/v4";

export const renameConnectorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(120, "Name must be at most 120 characters"),
});
export type RenameConnectorFormValues = z.infer<typeof renameConnectorSchema>;
