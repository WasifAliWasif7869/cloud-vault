import { signInSchema } from "@/features/auth/schemas/sign-in.schema";
import { z } from "zod/v4";

export const changeEmailSchema = signInSchema.pick({ email: true });

export type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>;
