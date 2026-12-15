import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { CHAT_PROVIDERS } from "../../../../lib/chat/chat.providers.js";
import type { SendMessageParams } from "../chat.schema.js";
import { readChatDocuments, readChatUploads } from "../chat-attachments.shared.js";
import { chatTitle } from "../chat-prompt.shared.js";

export const prepareChatTurn = async (userId: string, { chatId, content, documentIds, files }: SendMessageParams) => {
  if (!CHAT_PROVIDERS.length) {
    throw new AppError(503, "AI chat isn't configured. Add GROQ_API_KEY or OPENROUTER_API_KEY to the server.");
  }

  const existing = chatId ? await ChatModel.findOne({ _id: chatId, userId }).lean() : null;
  if (chatId && !existing) throw AppError.notFound("Chat not found");

  const [documents, uploads] = await Promise.all([readChatDocuments(userId, documentIds), readChatUploads(files)]);
  const chat = existing ?? (await ChatModel.create({ userId, title: chatTitle(content) })).toObject();
  const userMessage = await ChatMessageModel.create({
    chatId: chat._id,
    userId,
    role: "user",
    content,
    attachments: [...documents, ...uploads],
  });

  return { chat, userMessage: userMessage.toObject() };
};

export type PreparedChatTurn = Awaited<ReturnType<typeof prepareChatTurn>>;
