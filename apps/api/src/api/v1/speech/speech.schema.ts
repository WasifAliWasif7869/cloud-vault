import type { UploadedFile } from "express-fileupload";
import z from "zod";

export const transcribeSpeechSchema = z.object({
  audio: z
    .custom<UploadedFile>(
      (value) => typeof value === "object" && value !== null && Buffer.isBuffer((value as UploadedFile).data),
      "audio must be an uploaded recording",
    )
    .refine((file) => !file.truncated, "The recording is too long")
    .refine((file) => /^(audio|video)\//.test(file.mimetype), "audio must be an audio recording"),
});

export type TranscribeSpeechParams = z.infer<typeof transcribeSpeechSchema>;
