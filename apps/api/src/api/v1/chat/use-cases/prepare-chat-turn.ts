import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getChatProviders } from "../../../../lib/chat/chat.providers.js";
import { consumeDailyQuota, getUserLimits } from "../../../../lib/limits/index.js";
import { getSettings } from "../../../../lib/settings/index.js";
import type { SendMessageParams } from "../chat.schema.js";
import { readChatDocuments, readChatUploads } from "../chat-attachments.shared.js";
import { chatTitle } from "../chat-prompt.shared.js";

export const prepareChatTurn = async (
  user: AuthUserType,
  { chatId, content, documentIds, files }: SendMessageParams,
) => {
  const userId = user._id;
  const { messageMaxLength } = getSettings().chat;
  if (content.length > messageMaxLength) {
    throw AppError.badRequest(`Messages must be at most ${messageMaxLength.toLocaleString("en-US")} characters`);
  }
  const attachmentCount = new Set(documentIds).size + files.length;
  const { chatAttachmentsPerMessage } = getUserLimits(user);
  if (attachmentCount > chatAttachmentsPerMessage) {
    throw AppError.badRequest(
      chatAttachmentsPerMessage === 0
        ? "Attaching files to AI messages isn't included in your plan"
        : `Attach at most ${chatAttachmentsPerMessage} files per message on your plan`,
    );
  }
  if (!getChatProviders().length) {
    throw new AppError(503, "AI chat isn't configured. Add GROQ_API_KEY or OPENROUTER_API_KEY to the server.");
  }

  await consumeDailyQuota(user, "aiMessagesPerDay");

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
