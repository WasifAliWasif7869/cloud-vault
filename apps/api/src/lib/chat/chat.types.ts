export type ChatProviderId = "groq" | "openrouter";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatPrompt = { system: string; turns: ChatTurn[]; truncated: boolean };

export type ChatUsage = { inputTokens: number | null; outputTokens: number | null };

export type ProviderEvent = { type: "delta"; text: string } | { type: "usage"; usage: ChatUsage };

export type ChatProvider = {
  id: ChatProviderId;
  label: string;
  model: string;
  contextChars: number;
  stream: (prompt: ChatPrompt, signal: AbortSignal) => AsyncGenerator<ProviderEvent>;
};

export type ChatRunEvent =
  | { type: "provider"; provider: ChatProviderId; label: string; model: string }
  | { type: "reset" }
  | { type: "delta"; text: string };

export type ChatRunResult = {
  status: "complete" | "stopped" | "error";
  provider: ChatProvider | null;
  text: string;
  usage: ChatUsage | null;
  failedProviders: ChatProviderId[];
  firstTokenMs: number | null;
  durationMs: number;
  error: string | null;
};

export class ChatProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatProviderError";
  }
}
