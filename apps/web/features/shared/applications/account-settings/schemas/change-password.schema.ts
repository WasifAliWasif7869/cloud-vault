import { signInSchema } from "@/features/auth/schemas/sign-in.schema";
import { z } from "zod/v4";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: signInSchema.shape.password,
    confirmPassword: z.string().min(1, "Confirm your new password"),
    signOutOtherDevices: z.boolean(),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;
