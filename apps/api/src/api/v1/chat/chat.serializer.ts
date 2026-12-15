import type { ChatModelType } from "../../../db/models/chat.model.js";
import type { ChatAttachment, ChatBlock, ChatMessageModelType } from "../../../db/models/chat-message.model.js";
import type { ChatBlockResolver } from "./chat-blocks.shared.js";

type Identified = { _id: { toString(): string } };
type ChatRecord = ChatModelType & Identified & { createdAt?: Date };
type ChatMessageRecord = ChatMessageModelType & Identified & { createdAt?: Date };

export const serializeChatForClient = (chat: ChatRecord) => ({
  chatId: chat._id.toString(),
  title: chat.title,
  lastMessageAt: chat.lastMessageAt ?? null,
  createdAt: chat.createdAt ?? null,
});

export const serializeChatMessageForClient = (message: ChatMessageRecord, resolveBlock: ChatBlockResolver) => ({
  messageId: message._id.toString(),
  chatId: message.chatId.toString(),
  role: message.role,
  content: message.content ?? "",
  status: message.status ?? "complete",
  error: message.error ?? null,
  attachments: ((message.attachments ?? []) as ChatAttachment[]).map(
    ({ name, mimeType, size, source, documentId, truncated }) => ({
      name,
      mimeType,
      size,
      source,
      documentId,
      truncated,
    }),
  ),
  blocks: ((message.blocks ?? []) as ChatBlock[]).map(resolveBlock),
  meta:
    message.role === "assistant"
      ? {
          provider: message.provider ?? null,
          model: message.model ?? null,
          failedProviders: message.failedProviders ?? [],
          durationMs: message.durationMs ?? null,
          firstTokenMs: message.firstTokenMs ?? null,
          inputTokens: message.inputTokens ?? null,
          outputTokens: message.outputTokens ?? null,
        }
      : null,
  createdAt: message.createdAt ?? null,
});

export type ClientChat = ReturnType<typeof serializeChatForClient>;
export type ClientChatMessage = ReturnType<typeof serializeChatMessageForClient>;
