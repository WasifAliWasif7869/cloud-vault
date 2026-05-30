import { signUpSchema } from "@/features/auth/schemas/sign-up.schema";
import { z } from "zod/v4";

export const profileSchema = signUpSchema.omit({ password: true }).extend({
  profileImage: z.union([z.instanceof(File), z.string()]).nullish(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
