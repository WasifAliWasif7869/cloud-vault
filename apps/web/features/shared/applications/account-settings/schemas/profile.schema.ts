import { signUpSchema } from "@/features/auth/schemas/sign-up.schema";
import { z } from "zod/v4";

export const profileSchema = signUpSchema.pick({ name: true });

export type ProfileFormValues = z.infer<typeof profileSchema>;
