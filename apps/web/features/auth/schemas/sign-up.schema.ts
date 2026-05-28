import { z } from "zod/v4";
import { signInSchema } from "./sign-in.schema";

export const signUpSchema = signInSchema.extend({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
});
export type SignUpFormValues = z.infer<typeof signUpSchema>;
