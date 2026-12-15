import { ensureOk, readEventData } from "./chat.sse.js";
import {
  ChatProviderError,
  type ChatRequest,
  type ChatStep,
  type ChatToolCall,
  type ProviderEvent,
} from "./chat.types.js";

const THINK_OPEN = "<think>";
const THINK_CLOSE = "</think>";

type OpenAiUsage = { prompt_tokens?: number; completion_tokens?: number };

type OpenAiToolCallDelta = {
  index?: number;
  id?: string;
  function?: { name?: string; arguments?: string };
};

type OpenAiChunk = {
  choices?: { delta?: { content?: string | null; tool_calls?: OpenAiToolCallDelta[] | null } }[];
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

const toStepMessages = (steps: ChatStep[]) =>
  steps.map((step) =>
    step.role === "tool"
      ? { role: "tool", tool_call_id: step.toolCallId, content: step.content }
      : {
          role: "assistant",
          content: step.content || null,
          tool_calls: step.toolCalls.map(({ id, name, arguments: args }) => ({
            id,
            type: "function",
            function: { name, arguments: args },
          })),
        },
  );

const toOpenAiMessages = ({ system, turns, steps }: ChatRequest) => [
  { role: "system", content: system },
  ...turns.flatMap(({ role, content, steps: turnSteps = [] }) => [
    ...toStepMessages(turnSteps),
    ...(content ? [{ role, content }] : []),
  ]),
  ...toStepMessages(steps),
];

const collectToolCalls = () => {
  const calls = new Map<number, ChatToolCall>();
  return {
    add: (deltas: OpenAiToolCallDelta[]) => {
      for (const { index = calls.size, id, function: fn } of deltas) {
        const call = calls.get(index) ?? { id: "", name: "", arguments: "" };
        if (id) call.id = id;
        if (fn?.name) call.name += fn.name;
        if (fn?.arguments) call.arguments += fn.arguments;
        calls.set(index, call);
      }
    },
    list: () =>
      [...calls.values()]
        .map((call, index) => ({ ...call, id: call.id || `call_${index}` }))
        .filter((call) => call.name),
  };
};

export async function* streamOpenAiChat(
  { label, url, apiKey, model, maxOutputTokens, extraBody }: OpenAiStreamOptions,
  request: ChatRequest,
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
      messages: toOpenAiMessages(request),
      ...(request.tools.length
        ? {
            tools: request.tools.map((tool) => ({ type: "function", function: tool })),
            tool_choice: request.allowTools ? "auto" : "none",
          }
        : {}),
      ...extraBody,
    }),
  });
  await ensureOk(response, label);

  const filterThinking = createThinkFilter();
  const toolCalls = collectToolCalls();
  for await (const data of readEventData(response)) {
    if (data === "[DONE]") break;
    const chunk = JSON.parse(data) as OpenAiChunk;
    const error = chunk.error?.message ?? chunk.x_groq?.error;
    if (error) throw new ChatProviderError(`${label}: ${error}`);
    const delta = chunk.choices?.[0]?.delta;
    if (delta?.tool_calls?.length) toolCalls.add(delta.tool_calls);
    const text = filterThinking(delta?.content ?? "");
    if (text) yield { type: "delta", text };
    const usage = chunk.usage ?? chunk.x_groq?.usage;
    if (usage) {
      yield {
        type: "usage",
        usage: { inputTokens: usage.prompt_tokens ?? null, outputTokens: usage.completion_tokens ?? null },
      };
    }
  }
  const calls = toolCalls.list();
  if (calls.length) yield { type: "tool_calls", calls };
}
