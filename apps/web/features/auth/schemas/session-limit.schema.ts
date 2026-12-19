import { z } from "zod/v4";

export const sessionLimitSchema = z.object({
  sessionIds: z.array(z.string()).min(1, "Select a device to sign out"),
});
export type SessionLimitFormValues = z.infer<typeof sessionLimitSchema>;
