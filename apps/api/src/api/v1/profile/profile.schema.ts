import { z } from "zod/v4"
import type { UploadedFile } from "express-fileupload"
import { MAX_SIMPLE_FILES_SIZE, OTP_LENGTH } from "../../../config/constants.js"
import { signUpSchema } from "../auth/auth.schemas.js"

const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif"
]

// Reuse express-fileupload's UploadedFile type; only validate what we care about at runtime
export const profileImageFileSchema = z
  .custom<UploadedFile>(
    (val) =>
      typeof val === "object" &&
      val !== null &&
      typeof (val as UploadedFile).mimetype === "string",
    "Profile image must be an uploaded file"
  )
  .refine((file) => !file.truncated, "Image is too large and was truncated")
  .refine(
    (file) => file.size > 0 && file.size <= MAX_SIMPLE_FILES_SIZE,
    `Image must be between 1 byte and ${MAX_SIMPLE_FILES_SIZE / (1024 * 1024)}MB`
  )
  .refine(
    (file) => ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype),
    "Profile image must be a JPEG, PNG, WebP or GIF"
  )

export const profileSchema = signUpSchema
  .omit({ password: true, otp: true })
  .extend({
    // Either a freshly uploaded file or an existing image URL/path
    profileImage: z.union([profileImageFileSchema, z.string()]).nullish(),
    otp: z.string().min(OTP_LENGTH).max(OTP_LENGTH).optional()
  })

export type ProfileImageFile = z.infer<typeof profileImageFileSchema>
export type ProfileFormValues = z.infer<typeof profileSchema>
