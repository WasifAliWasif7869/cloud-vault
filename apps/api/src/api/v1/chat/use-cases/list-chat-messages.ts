import ChatModel from "../../../../db/models/chat.model.js";
import type { ChatBlock } from "../../../../db/models/chat-message.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { serializeChatForClient, serializeChatMessageForClient } from "../chat.serializer.js";
import { resolveChatBlocks } from "../chat-blocks.shared.js";

export const listChatMessages = async (userId: string, chatId: string) => {
  const chat = await ChatModel.findOne({ _id: chatId, userId }).lean();
  if (!chat) throw AppError.notFound("Chat not found");

  const messages = await ChatMessageModel.find({ chatId: chat._id })
    .select("-attachments.text")
    .sort({ createdAt: 1 })
    .lean();
  const resolveBlock = await resolveChatBlocks(
    userId,
    messages.flatMap((message) => (message.blocks ?? []) as ChatBlock[]),
  );
  return {
    chat: serializeChatForClient(chat),
    messages: messages.map((message) => serializeChatMessageForClient(message, resolveBlock)),
  };
};
