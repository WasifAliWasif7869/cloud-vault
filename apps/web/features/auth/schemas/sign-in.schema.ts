import { z } from "zod/v4";

export const signInSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(32)
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter (a-z).",
    })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter (A-Z).",
    })
    .regex(/\d/, {
      message: "Password must contain at least one number (0-9).",
    })
    .regex(/[@$!%*?&]/, {
      message:
        "Password must contain at least one special character (e.g., @, $, !, %, *, ?, &).",
    })
    .regex(/^[A-Za-z\d@$!%*?&]+$/, {
      message:
        "Password contains invalid characters. Only letters, numbers, and standard special characters are allowed.",
    }),
});
export type SignInFormValues = z.infer<typeof signInSchema>;
