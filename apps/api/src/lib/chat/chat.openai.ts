import { ensureOk, readEventData } from "./chat.sse.js";
import { type ChatPrompt, ChatProviderError, type ProviderEvent } from "./chat.types.js";

const THINK_OPEN = "<think>";
const THINK_CLOSE = "</think>";

type OpenAiUsage = { prompt_tokens?: number; completion_tokens?: number };

type OpenAiChunk = {
  choices?: { delta?: { content?: string | null } }[];
  usage?: OpenAiUsage | null;
  x_groq?: { usage?: OpenAiUsage; error?: string };
  error?: { message?: string };
};

type OpenAiStreamOptions = {
  label: string;
  url: string;
  apiKey: string;
  model: string;
  maxOutputTokens: number;
  extraBody?: Record<string, unknown>;
};

const partialTagLength = (text: string, tag: string) => {
  for (let length = Math.min(text.length, tag.length - 1); length > 0; length -= 1) {
    if (tag.startsWith(text.slice(-length))) return length;
  }
  return 0;
};

const createThinkFilter = () => {
  let buffer = "";
  let thinking = false;
  return (text: string) => {
    buffer += text;
    let visible = "";
    while (buffer) {
      const tag = thinking ? THINK_CLOSE : THINK_OPEN;
      const index = buffer.indexOf(tag);
      if (index >= 0) {
        if (!thinking) visible += buffer.slice(0, index);
        buffer = buffer.slice(index + tag.length);
        thinking = !thinking;
        continue;
      }
      const keep = partialTagLength(buffer, tag);
      if (!thinking) visible += buffer.slice(0, buffer.length - keep);
      buffer = buffer.slice(buffer.length - keep);
      break;
    }
    return visible;
  };
};

export async function* streamOpenAiChat(
  { label, url, apiKey, model, maxOutputTokens, extraBody }: OpenAiStreamOptions,
  { system, turns }: ChatPrompt,
  signal: AbortSignal,
): AsyncGenerator<ProviderEvent> {
  const response = await fetch(url, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      stream: true,
      stream_options: { include_usage: true },
      max_completion_tokens: maxOutputTokens,
      messages: [{ role: "system", content: system }, ...turns],
      ...extraBody,
    }),
  });
  await ensureOk(response, label);

  const filterThinking = createThinkFilter();
  for await (const data of readEventData(response)) {
    if (data === "[DONE]") break;
    const chunk = JSON.parse(data) as OpenAiChunk;
    const error = chunk.error?.message ?? chunk.x_groq?.error;
    if (error) throw new ChatProviderError(`${label}: ${error}`);
    const text = filterThinking(chunk.choices?.[0]?.delta?.content ?? "");
    if (text) yield { type: "delta", text };
    const usage = chunk.usage ?? chunk.x_groq?.usage;
    if (usage) {
      yield {
        type: "usage",
        usage: { inputTokens: usage.prompt_tokens ?? null, outputTokens: usage.completion_tokens ?? null },
      };
    }
  }
}
