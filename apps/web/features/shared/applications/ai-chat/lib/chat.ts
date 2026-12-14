import type { DocumentItem } from "@/features/shared/types/documents";

export type ChatProviderId = "groq" | "openrouter" | "gemini" | "modal";

export type ChatMessageStatus = "complete" | "stopped" | "error";

export interface Chat {
  chatId: string;
  title: string;
  lastMessageAt: string | null;
  createdAt: string | null;
}

export interface ChatAttachment {
  name: string;
  mimeType: string | null;
  size: number;
  source: "cloudvault" | "upload";
  documentId: string | null;
  truncated: boolean;
}

export interface ChatReplyMeta {
  provider: ChatProviderId | null;
  model: string | null;
  failedProviders: ChatProviderId[];
  durationMs: number | null;
  firstTokenMs: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
}

export type ChatBlock =
  | { type: "files"; query: string; files: DocumentItem[] }
  | {
      type: "image";
      imageId: string;
      prompt: string;
      url: string | null;
      width: number;
      height: number;
      documentId: string | null;
    }
  | { type: "action"; app: string; section: string | null; label: string };

export interface ChatMessage {
  messageId: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  status: ChatMessageStatus;
  error: string | null;
  attachments: ChatAttachment[];
  blocks: ChatBlock[];
  meta: ChatReplyMeta | null;
  createdAt: string | null;
}

export interface ChatModelInfo {
  provider: ChatProviderId;
  label: string;
  model: string;
}

export type PendingAttachment =
  | {
      key: string;
      source: "cloudvault";
      name: string;
      size: number;
      mimeType: string;
      documentId: string;
    }
  | {
      key: string;
      source: "upload";
      name: string;
      size: number;
      mimeType: string;
      file: File;
    };

export const PROVIDER_LABELS: Record<ChatProviderId, string> = {
  groq: "Groq",
  openrouter: "OpenRouter",
  gemini: "Gemini",
  modal: "CloudVault GPU",
};

export const MAX_ATTACHMENTS = 5;
export const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;
export const MAX_MESSAGE_LENGTH = 20_000;

export const UPLOAD_ACCEPT =
  ".txt,.md,.markdown,.csv,.log,.json,.yaml,.yml,.xml,.html,.css,.js,.jsx,.ts,.tsx,.py,.java,.go,.rs,.rb,.php,.c,.h,.cpp,.cs,.sql,.sh,.pdf,text/*,application/pdf";

export const CLOUDVAULT_ACCEPT = `${UPLOAD_ACCEPT},audio/*,video/*`;

export const EXAMPLE_PROMPTS = [
  "Summarize this document in five bullet points",
  "What are the key dates and deadlines mentioned?",
  "Explain this code and point out possible bugs",
  "Draft a reply email based on this file",
];

export const CHATS_QUERY_KEY = ["ai-chat", "chats"] as const;
export const CHAT_MODELS_QUERY_KEY = ["ai-chat", "models"] as const;
export const chatMessagesQueryKey = (chatId: string) =>
  ["ai-chat", "messages", chatId] as const;

export const formatDuration = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;

export const formatTokens = (tokens: number) => tokens.toLocaleString();
