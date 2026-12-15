import { z } from "zod/v4";

export const deleteAccountSchema = z.object({
  password: z.string(),
  confirmation: z.string().trim().min(1, "Type your email address to confirm"),
});

export type DeleteAccountFormValues = z.infer<typeof deleteAccountSchema>;
