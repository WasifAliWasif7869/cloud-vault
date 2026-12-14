import { useAiChatStore, type ChatStream } from "@/stores/use-ai-chat-store";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listChatMessages, streamChatMessage } from "../lib/apis";
import {
  CHATS_QUERY_KEY,
  chatMessagesQueryKey,
  type ChatMessage,
  type PendingAttachment,
} from "../lib/chat";
import { useActiveChat } from "./use-active-chat";

type MessagesData = Awaited<ReturnType<typeof listChatMessages>>;

const toChatAttachment = (attachment: PendingAttachment) => ({
  name: attachment.name,
  mimeType: attachment.mimeType,
  size: attachment.size,
  source: attachment.source,
  documentId: attachment.source === "cloudvault" ? attachment.documentId : null,
  truncated: false,
});

const stoppedReply = (stream: ChatStream, chatId: string): ChatMessage => ({
  messageId: `local-${Date.now()}`,
  chatId,
  role: "assistant",
  content: stream.text,
  status: "stopped",
  error: null,
  attachments: [],
  blocks: stream.blocks,
  meta: {
    provider: stream.provider?.provider ?? null,
    model: stream.provider?.model ?? null,
    failedProviders: stream.failedProviders,
    durationMs: Date.now() - stream.startedAt,
    firstTokenMs: stream.firstTokenAt
      ? stream.firstTokenAt - stream.startedAt
      : null,
    inputTokens: null,
    outputTokens: null,
  },
  createdAt: new Date().toISOString(),
});

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  const { chatId: activeChatId, setChatId } = useActiveChat();

  const appendMessage = (chatId: string, message: ChatMessage) =>
    queryClient.setQueryData<MessagesData>(
      chatMessagesQueryKey(chatId),
      (current) =>
        current && { ...current, messages: [...current.messages, message] },
    );

  return async (content: string) => {
    const store = useAiChatStore.getState();
    if (store.stream) return;

    const attachments = store.attachments;
    const controller = new AbortController();
    store.startStream({
      chatId: activeChatId,
      content,
      attachments: attachments.map(toChatAttachment),
      accepted: false,
      provider: null,
      failedProviders: [],
      text: "",
      toolStatus: null,
      blocks: [],
      startedAt: Date.now(),
      firstTokenAt: null,
      controller,
    });
    store.clearAttachments();
    const { updateStream } = store;

    try {
      const events = streamChatMessage(
        { chatId: activeChatId, content, attachments },
        controller.signal,
      );
      for await (const { event, data } of events) {
        if (event === "chat") {
          const chatId = data.chat.chatId;
          queryClient.setQueryData<MessagesData>(
            chatMessagesQueryKey(chatId),
            (current) => ({
              chat: data.chat,
              messages: [...(current?.messages ?? []), data.userMessage],
            }),
          );
          const navigation = activeChatId ? null : setChatId(chatId);
          updateStream(() => ({ chatId, accepted: true }));
          await navigation;
          await queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
        } else if (event === "provider") {
          updateStream((stream) => ({
            provider: data,
            failedProviders: stream.provider
              ? [...stream.failedProviders, stream.provider.provider]
              : stream.failedProviders,
          }));
        } else if (event === "reset") {
          updateStream(() => ({ text: "" }));
        } else if (event === "tool") {
          updateStream(() => ({ toolStatus: data.status }));
        } else if (event === "block") {
          updateStream((stream) => ({
            toolStatus: null,
            blocks: [...stream.blocks, data.block],
          }));
        } else if (event === "delta") {
          updateStream((stream) => ({
            toolStatus: null,
            text: stream.text + data.text,
            firstTokenAt: stream.firstTokenAt ?? Date.now(),
          }));
        } else if (event === "done") {
          appendMessage(data.message.chatId, data.message);
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      const stream = useAiChatStore.getState().stream;
      if (controller.signal.aborted) {
        if (stream?.accepted && stream.chatId) {
          appendMessage(stream.chatId, stoppedReply(stream, stream.chatId));
        }
      } else {
        if (!stream?.accepted) store.restoreDraft(content, attachments);
        toast.error(
          error instanceof Error
            ? error.message
            : "The message couldn't be sent.",
        );
      }
    } finally {
      useAiChatStore.getState().endStream();
      await queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY });
    }
  };
};
