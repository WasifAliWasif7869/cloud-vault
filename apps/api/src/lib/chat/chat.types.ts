export type ChatProviderId = "groq" | "openrouter";

export type ChatTurn = { role: "user" | "assistant"; content: string; steps?: ChatStep[] };

export type ChatPrompt = { system: string; turns: ChatTurn[]; truncated: boolean };

export type ChatToolCall = { id: string; name: string; arguments: string };

export type ChatStep =
  | { role: "assistant"; content: string; toolCalls: ChatToolCall[] }
  | { role: "tool"; toolCallId: string; content: string };

export type ChatToolDefinition = { name: string; description: string; parameters: Record<string, unknown> };

export type ChatToolkit = {
  definitions: ChatToolDefinition[];
  run: (call: ChatToolCall, signal: AbortSignal) => Promise<string>;
};

export type ChatRequest = ChatPrompt & { steps: ChatStep[]; tools: ChatToolDefinition[]; allowTools: boolean };

export type ChatUsage = { inputTokens: number | null; outputTokens: number | null };

export type ProviderEvent =
  | { type: "delta"; text: string }
  | { type: "usage"; usage: ChatUsage }
  | { type: "tool_calls"; calls: ChatToolCall[] };

export type ChatProvider = {
  id: ChatProviderId;
  label: string;
  model: string;
  fetchContextWindow: () => Promise<number | null>;
  stream: (request: ChatRequest, signal: AbortSignal) => AsyncGenerator<ProviderEvent>;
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
