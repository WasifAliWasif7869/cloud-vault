import type { UploadedFile } from "express-fileupload";
import { z } from "zod/v4";
import { MAX_SIMPLE_FILES_SIZE, OTP_LENGTH } from "../../../config/constants.js";
import { NOTIFICATION_CHANNELS, NOTIFICATION_EVENT_IDS } from "../../../config/notifications.js";
import { signInSchema, signUpSchema } from "../auth/auth.schemas.js";

const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Reuse express-fileupload's UploadedFile type; only validate what we care about at runtime
const profileImageFileSchema = z
  .custom<UploadedFile>(
    (val) => typeof val === "object" && val !== null && typeof (val as UploadedFile).mimetype === "string",
    "Profile image must be an uploaded file",
  )
  .refine((file) => !file.truncated, "Image is too large and was truncated")
  .refine(
    (file) => file.size > 0 && file.size <= MAX_SIMPLE_FILES_SIZE,
    `Image must be between 1 byte and ${MAX_SIMPLE_FILES_SIZE / (1024 * 1024)}MB`,
  )
  .refine((file) => ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype), "Profile image must be a JPEG, PNG, WebP or GIF");

export const profileSchema = signUpSchema.omit({ password: true, otp: true, email: true }).extend({
  // Either a freshly uploaded file or an existing image URL/path
  profileImage: z.union([profileImageFileSchema, z.string()]).nullish(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;

export const changeEmailSchema = signUpSchema.pick({ email: true }).extend({
  otp: z.string().min(OTP_LENGTH).max(OTP_LENGTH),
});

export type ChangeEmailValues = z.infer<typeof changeEmailSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: signInSchema.shape.password,
    signOutOtherDevices: z.boolean().default(false),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const notificationPreferenceSchema = z.object({
  event: z.enum(NOTIFICATION_EVENT_IDS),
  channel: z.enum(NOTIFICATION_CHANNELS),
  enabled: z.boolean(),
});

export type NotificationPreferenceValues = z.infer<typeof notificationPreferenceSchema>;

export const deleteAccountSchema = z.object({
  confirmation: z.string().trim().min(1, "Type your email address to confirm"),
  password: z.string().optional(),
});

export type DeleteAccountValues = z.infer<typeof deleteAccountSchema>;
