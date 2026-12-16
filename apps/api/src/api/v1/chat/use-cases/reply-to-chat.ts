import type { Types } from "mongoose";
import { CHAT_HISTORY_BATCH_SIZE } from "../../../../config/constants.js";
import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel, {
  type ChatAttachment,
  type ChatBlock,
  type ChatMessageModelType,
} from "../../../../db/models/chat-message.model.js";
import { getPromptBudget } from "../../../../lib/chat/chat.context.js";
import { getChatProviders, runChatCompletion } from "../../../../lib/chat/chat.providers.js";
import { estimateTokens, estimateTurnTokens } from "../../../../lib/chat/chat.tokens.js";
import type { ChatProvider, ChatRunEvent, ChatTurn } from "../../../../lib/chat/chat.types.js";
import { countUserDocuments } from "../../analytics/analytics.shared.js";
import { getStorageUsage } from "../../profile/use-cases/get-storage-usage.js";
import { serializeChatMessageForClient } from "../chat.serializer.js";
import { resolveChatBlocks } from "../chat-blocks.shared.js";
import { buildChatPrompt, type ChatUserContext, replayBlocks, uniqueAttachments } from "../chat-prompt.shared.js";
import { type ChatToolEvent, createChatToolkit } from "../chat-tools.shared.js";
import { CHAT_TOOLS } from "../tools/index.js";
import type { PreparedChatTurn } from "./prepare-chat-turn.js";

type StoredMessage = Pick<ChatMessageModelType, "role" | "content" | "blocks" | "status"> & {
  _id: Types.ObjectId;
};

const toTurn = (message: StoredMessage): ChatTurn | null => {
  if (message.role === "assistant" && message.status === "error") return null;
  const turn: ChatTurn = {
    role: message.role as ChatTurn["role"],
    content: message.content ?? "",
    steps: replayBlocks(message._id.toString(), (message.blocks ?? []) as ChatBlock[]),
  };
  return turn.content || turn.steps?.length ? turn : null;
};

const loadHistory = async (chatId: PreparedChatTurn["chat"]["_id"], budgetTokens: number) => {
  const history: ChatTurn[] = [];
  let used = 0;
  const cursor = ChatMessageModel.find({ chatId })
    .select("role content blocks status")
    .sort({ createdAt: -1 })
    .lean()
    .cursor({ batchSize: CHAT_HISTORY_BATCH_SIZE });
  for await (const message of cursor) {
    const turn = toTurn(message as StoredMessage);
    if (!turn) continue;
    history.unshift(turn);
    used += estimateTurnTokens(turn);
    if (used >= budgetTokens) break;
  }
  return history;
};

const loadContext = async (chatId: PreparedChatTurn["chat"]["_id"], budgetTokens: number) => {
  const [history, withFiles] = await Promise.all([
    loadHistory(chatId, budgetTokens),
    ChatMessageModel.find({ chatId, "attachments.0": { $exists: true } })
      .select("attachments")
      .sort({ createdAt: 1 })
      .lean(),
  ]);
  const attachments = uniqueAttachments(withFiles.flatMap((message) => message.attachments as ChatAttachment[]));
  return { history, attachments };
};

const loadUserContext = async (user: AuthUserType, timezone: string): Promise<ChatUserContext> => {
  const [storage, counts] = await Promise.all([getStorageUsage(user), countUserDocuments(user._id)]);
  return { name: user.name, timezone, subscription: user.subscription, storage, counts };
};

export const replyToChat = async (
  { chat, userMessage }: PreparedChatTurn,
  { user, timezone }: { user: AuthUserType; timezone: string },
  signal: AbortSignal,
  emit: (event: ChatRunEvent | ChatToolEvent) => void,
) => {
  const { toolkit, blocks } = createChatToolkit(CHAT_TOOLS, { user, chatId: chat._id.toString(), timezone }, emit);
  const toolTokens = estimateTokens(JSON.stringify(toolkit.definitions));
  const promptBudget = async (provider: ChatProvider) => Math.max(0, (await getPromptBudget(provider)) - toolTokens);
  const largestBudget = Math.max(0, ...(await Promise.all(getChatProviders().map(promptBudget))));
  const [{ history, attachments }, userContext] = await Promise.all([
    loadContext(chat._id, largestBudget),
    loadUserContext(user, timezone),
  ]);
  const result = await runChatCompletion(
    async (provider) => buildChatPrompt(history, attachments, userContext, await promptBudget(provider)),
    toolkit,
    signal,
    emit,
  );

  const reply = await ChatMessageModel.create({
    chatId: chat._id,
    userId: userMessage.userId,
    role: "assistant",
    content: result.text,
    blocks,
    status: result.status,
    error: result.error,
    provider: result.provider?.id ?? null,
    model: result.provider?.model ?? null,
    failedProviders: result.failedProviders,
    durationMs: result.durationMs,
    firstTokenMs: result.firstTokenMs,
    inputTokens: result.usage?.inputTokens ?? null,
    outputTokens: result.usage?.outputTokens ?? null,
  });
  await ChatModel.updateOne({ _id: chat._id }, { lastMessageAt: new Date() });

  const resolveBlock = await resolveChatBlocks(user._id, blocks);
  return serializeChatMessageForClient(reply.toObject(), resolveBlock);
};
