import mongoose, { type InferRawDocType } from "mongoose";

const chatConfig = {
  userId: { type: mongoose.Types.ObjectId, required: true, ref: "User" },
  title: { type: String, required: true },
  lastMessageAt: { type: Date, required: false, default: Date.now },
} as const;

export type ChatModelType = InferRawDocType<typeof chatConfig>;

const ChatSchema = new mongoose.Schema(chatConfig, { timestamps: true, collection: "chats" });

ChatSchema.index({ userId: 1, lastMessageAt: -1 });

const ChatModel =
  (mongoose.models.Chat as mongoose.Model<ChatModelType>) || mongoose.model<ChatModelType>("Chat", ChatSchema);

export default ChatModel;
