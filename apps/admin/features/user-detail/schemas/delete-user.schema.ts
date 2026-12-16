import { z } from "zod/v4";

export const deleteUserSchema = z.object({
  confirmation: z.string().trim().min(1, "Type the email address to confirm"),
});

export type DeleteUserFormValues = z.infer<typeof deleteUserSchema>;
