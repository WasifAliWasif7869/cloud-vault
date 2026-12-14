import { del, get, patch, post } from "@/lib/axios";
import { API_BASE_URL } from "@/lib/constants";
import { getBrowserTimezone } from "@/lib/date";
import type {
  Chat,
  ChatBlock,
  ChatMessage,
  ChatModelInfo,
  ChatProviderId,
  PendingAttachment,
} from "./chat";

interface ChatsResponse extends BaseApiResponse {
  chats: Chat[];
}

interface ChatMessagesResponse extends BaseApiResponse {
  chat: Chat;
  messages: ChatMessage[];
}

interface ChatModelsResponse extends BaseApiResponse {
  models: ChatModelInfo[];
}

export type ChatStreamEvent =
  | { event: "chat"; data: { chat: Chat; userMessage: ChatMessage } }
  | {
      event: "provider";
      data: { provider: ChatProviderId; label: string; model: string };
    }
  | { event: "reset"; data: Record<string, never> }
  | { event: "delta"; data: { text: string } }
  | { event: "tool"; data: { name: string; status: string } }
  | { event: "block"; data: { block: ChatBlock } }
  | { event: "done"; data: { message: ChatMessage } }
  | { event: "error"; data: { message: string } };

export interface SendChatMessagePayload {
  chatId: string | null;
  content: string;
  attachments: PendingAttachment[];
}

export const listChats = async () =>
  (await get<ChatsResponse>("/chat")).data.chats;

export const listChatModels = async () =>
  (await get<ChatModelsResponse>("/chat/models")).data.models;

export const listChatMessages = async (
  chatId: string,
  signal?: AbortSignal,
) => {
  const { data } = await get<ChatMessagesResponse>("/chat/messages", {
    params: { chatId },
    signal,
  });
  return { chat: data.chat, messages: data.messages };
};

export const renameChat = async (chatId: string, title: string) =>
  patch<BaseApiResponse>("/chat", { chatId, title });

export const deleteChat = async (chatId: string) =>
  del<BaseApiResponse>("/chat", { data: { chatId } });

interface SaveChatImageResponse extends BaseApiResponse {
  documentId: string;
}

export const saveChatImage = async (messageId: string, imageId: string) =>
  (await post<SaveChatImageResponse>("/chat/images", { messageId, imageId }))
    .data.documentId;

const toFormData = ({
  chatId,
  content,
  attachments,
}: SendChatMessagePayload) => {
  const form = new FormData();
  form.append("content", content);
  if (chatId) form.append("chatId", chatId);
  form.append(
    "documentIds",
    JSON.stringify(
      attachments.flatMap((attachment) =>
        attachment.source === "cloudvault" ? [attachment.documentId] : [],
      ),
    ),
  );
  for (const attachment of attachments) {
    if (attachment.source === "upload") {
      form.append("files", attachment.file, attachment.name);
    }
  }
  return form;
};

const parseEvent = (block: string): ChatStreamEvent | null => {
  let event = "message";
  const data: string[] = [];
  for (const line of block.split("\n")) {
    if (line.startsWith("event:")) event = line.slice(6).trim();
    else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
  }
  if (!data.length) return null;
  return { event, data: JSON.parse(data.join("\n")) } as ChatStreamEvent;
};

export async function* streamChatMessage(
  payload: SendChatMessagePayload,
  signal: AbortSignal,
) {
  const response = await fetch(`${API_BASE_URL}/chat/messages`, {
    method: "POST",
    body: toFormData(payload),
    credentials: "include",
    headers: { "X-Timezone": getBrowserTimezone() },
    signal,
  });

  if (!response.ok || !response.body) {
    const body = (await response
      .json()
      .catch(() => null)) as BaseApiResponse | null;
    throw new Error(body?.message ?? "The message couldn't be sent.");
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value.replace(/\r\n/g, "\n");
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      const event = parseEvent(block);
      if (event) yield event;
    }
  }
}
