import { z } from "zod/v4";

export const profileSchema = z.object({
  displayName: z
    .string()
    .min(1, "Display name is required")
    .max(50, "Display name must be 50 characters or fewer"),
  email: z.email("Enter a valid email"),
  profileImage: z.union([z.instanceof(File), z.string()]).nullish(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
