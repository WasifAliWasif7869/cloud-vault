import mongoose, { type InferRawDocType } from "mongoose";

export const CHAT_ROLES = ["user", "assistant"] as const;
export const CHAT_MESSAGE_STATUSES = ["complete", "stopped", "error"] as const;

export type ChatAttachment = {
  name: string;
  mimeType: string | null;
  size: number;
  source: "cloudvault" | "upload";
  documentId: string | null;
  text: string;
  truncated: boolean;
};

export type ChatFilesBlock = {
  type: "files";
  query: string;
  files: { documentId: string; name: string }[];
};

export type ChatImageBlock = {
  type: "image";
  imageId: string;
  prompt: string;
  key: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  hash: string;
  documentId: string | null;
};

export type ChatActionBlock = {
  type: "action";
  app: string;
  section: string | null;
  label: string;
};

export type ChatBlock = ChatFilesBlock | ChatImageBlock | ChatActionBlock;

const chatMessageConfig = {
  chatId: { type: mongoose.Types.ObjectId, required: true, ref: "Chat" },
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  role: { type: String, enum: CHAT_ROLES, required: true },
  content: { type: String, required: false, default: "" },
  attachments: { type: [mongoose.Schema.Types.Mixed], required: false, default: [] },
  blocks: { type: [mongoose.Schema.Types.Mixed], required: false, default: [] },
  status: { type: String, enum: CHAT_MESSAGE_STATUSES, required: false, default: "complete" },
  error: { type: String, required: false, default: null },
  provider: { type: String, required: false, default: null },
  model: { type: String, required: false, default: null },
  failedProviders: { type: [String], required: false, default: [] },
  durationMs: { type: Number, required: false, default: null },
  firstTokenMs: { type: Number, required: false, default: null },
  inputTokens: { type: Number, required: false, default: null },
  outputTokens: { type: Number, required: false, default: null },
} as const;

export type ChatMessageModelType = InferRawDocType<typeof chatMessageConfig>;
export type ChatRole = (typeof CHAT_ROLES)[number];
export type ChatMessageStatus = (typeof CHAT_MESSAGE_STATUSES)[number];

const ChatMessageSchema = new mongoose.Schema(chatMessageConfig, {
  timestamps: { createdAt: true, updatedAt: false },
  collection: "chat_messages",
});

ChatMessageSchema.index({ chatId: 1, createdAt: 1 });
ChatMessageSchema.index({ userId: 1 });

const ChatMessageModel =
  (mongoose.models.ChatMessage as mongoose.Model<ChatMessageModelType>) ||
  mongoose.model<ChatMessageModelType>("ChatMessage", ChatMessageSchema);

export default ChatMessageModel;
