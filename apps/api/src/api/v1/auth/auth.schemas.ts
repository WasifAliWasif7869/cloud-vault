import z from "zod";
import { OTP_LENGTH } from "../../../config/constants.js";

export const signInSchema = z.object({
  email: z.email("Invalid Email"),
  password: z
    .string()
    .min(8)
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
      message: "Password must contain at least one special character (e.g., @, $, !, %, *, ?, &).",
    })
    .regex(/^[A-Za-z\d@$!%*?&]+$/, {
      message:
        "Password contains invalid characters. Only letters, numbers, and standard special characters are allowed.",
    }),
});

export const signUpSchema = signInSchema.extend({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be at most 50 characters"),
  otp: z
    .string()
    .min(OTP_LENGTH, `OTP must be of ${OTP_LENGTH} numbers`)
    .max(OTP_LENGTH, `OTP must be of ${OTP_LENGTH} numbers`),
});

export const signInCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { error: "Enter the 6-digit code" }),
});

export const completeSignInSchema = z.object({
  sessionIds: z.array(z.string().regex(/^[a-f0-9]{64}$/)).max(100),
});

export const verifyEmailSchema = signInSchema.omit({ password: true });

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type SignInCodeValues = z.infer<typeof signInCodeSchema>;
export type CompleteSignInValues = z.infer<typeof completeSignInSchema>;
export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
