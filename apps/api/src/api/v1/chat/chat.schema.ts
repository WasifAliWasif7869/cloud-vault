import type { UploadedFile } from "express-fileupload";
import z from "zod";
import { CHAT_MAX_ATTACHMENTS, CHAT_MESSAGE_MAX_LENGTH, CHAT_TITLE_MAX_LENGTH } from "../../../config/constants.js";

const chatId = z
  .string({ error: "chatId is required" })
  .regex(/^[a-f\d]{24}$/i, { error: "chatId must be a chat identifier" });

const parseJsonList = (value: unknown) => {
  if (value === undefined || value === "") return [];
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const uploadedFileSchema = z
  .custom<UploadedFile>(
    (value) => typeof value === "object" && value !== null && Buffer.isBuffer((value as UploadedFile).data),
    "files must be uploaded files",
  )
  .refine((file) => !file.truncated, "A file is too large to attach");

export const chatParamsSchema = z.object({ chatId });

export const sendMessageSchema = z
  .object({
    chatId: chatId.optional(),
    content: z
      .string({ error: "content is required" })
      .trim()
      .min(1, { error: "Write a message first" })
      .max(CHAT_MESSAGE_MAX_LENGTH, { error: `Messages must be at most ${CHAT_MESSAGE_MAX_LENGTH} characters` }),
    documentIds: z.preprocess(
      parseJsonList,
      z.array(z.string().min(1).max(128), { error: "documentIds must be a list of files" }),
    ),
    files: z.preprocess((value) => (value === undefined ? [] : [value].flat()), z.array(uploadedFileSchema)),
  })
  .refine(
    ({ documentIds, files }) => new Set(documentIds).size + files.length <= CHAT_MAX_ATTACHMENTS,
    `Attach at most ${CHAT_MAX_ATTACHMENTS} files per message`,
  );

export const renameChatSchema = z.object({
  chatId,
  title: z
    .string({ error: "title is required" })
    .trim()
    .min(1, { error: "title cannot be empty" })
    .max(CHAT_TITLE_MAX_LENGTH, { error: `title must be at most ${CHAT_TITLE_MAX_LENGTH} characters` }),
});

export const saveChatImageSchema = z.object({
  messageId: z
    .string({ error: "messageId is required" })
    .regex(/^[a-f\d]{24}$/i, { error: "messageId must be a message identifier" }),
  imageId: z.uuid({ error: "imageId must be an image identifier" }),
});

export type ChatParams = z.infer<typeof chatParamsSchema>;
export type SendMessageParams = z.infer<typeof sendMessageSchema>;
export type RenameChatParams = z.infer<typeof renameChatSchema>;
export type SaveChatImageParams = z.infer<typeof saveChatImageSchema>;
