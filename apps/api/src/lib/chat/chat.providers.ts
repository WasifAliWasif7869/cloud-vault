import { CHAT_FIRST_TOKEN_TIMEOUT } from "../../config/constants.js";
import { config } from "../../config/index.js";
import { logger } from "../../lib/logger.js";
import { getSettings } from "../settings/index.js";
import { createGroqProvider } from "./chat.groq.js";
import { createOpenRouterProvider } from "./chat.openrouter.js";
import {
  type ChatPrompt,
  type ChatProvider,
  ChatProviderError,
  type ChatProviderId,
  type ChatRunEvent,
  type ChatRunResult,
  type ChatStep,
  type ChatToolCall,
  type ChatToolkit,
  type ChatUsage,
} from "./chat.types.js";

const { groq, openrouter } = config.ai;

export const getChatProviders = (): ChatProvider[] => {
  const { provider: preferred, model } = getSettings().chat;
  const providers = [
    ...(groq ? [createGroqProvider({ ...groq, model: preferred === "groq" ? model : groq.model })] : []),
    ...(openrouter
      ? [createOpenRouterProvider({ ...openrouter, model: preferred === "openrouter" ? model : openrouter.model })]
      : []),
  ];
  return providers.sort((a, b) => Number(b.id === preferred) - Number(a.id === preferred));
};

const addTokens = (total: number | null | undefined, next: number | null) =>
  next === null ? (total ?? null) : (total ?? 0) + next;

const addUsage = (total: ChatUsage | null, next: ChatUsage): ChatUsage => ({
  inputTokens: addTokens(total?.inputTokens, next.inputTokens),
  outputTokens: addTokens(total?.outputTokens, next.outputTokens),
});

export const runChatCompletion = async (
  buildPrompt: (provider: ChatProvider) => Promise<ChatPrompt>,
  toolkit: ChatToolkit,
  signal: AbortSignal,
  emit: (event: ChatRunEvent) => void,
): Promise<ChatRunResult> => {
  const started = performance.now();
  const failedProviders: ChatProviderId[] = [];
  const steps: ChatStep[] = [];
  const elapsed = () => Math.round(performance.now() - started);

  const providers = getChatProviders();
  const { maxToolRounds } = getSettings().chat;
  for (const [index, provider] of providers.entries()) {
    const isLast = index === providers.length - 1;
    const prompt = await buildPrompt(provider);
    if (prompt.truncated && !isLast) continue;
    const attempt = new AbortController();
    const forwardAbort = () => attempt.abort(signal.reason);
    signal.addEventListener("abort", forwardAbort, { once: true });
    const firstTokenTimer = isLast
      ? undefined
      : setTimeout(
          () =>
            attempt.abort(
              new ChatProviderError(
                `${provider.label} didn't start replying within ${CHAT_FIRST_TOKEN_TIMEOUT / 1000}s`,
              ),
            ),
          CHAT_FIRST_TOKEN_TIMEOUT,
        );
    let text = "";
    let usage: ChatUsage | null = null;
    let firstTokenMs: number | null = null;
    const result = (status: ChatRunResult["status"]): ChatRunResult => ({
      status,
      provider,
      text,
      usage,
      failedProviders,
      firstTokenMs,
      durationMs: elapsed(),
      error: null,
    });

    emit({ type: "provider", provider: provider.id, label: provider.label, model: provider.model });
    try {
      for (let round = 0; ; round += 1) {
        const allowTools = round < maxToolRounds;
        let calls: ChatToolCall[] = [];
        let roundText = "";
        const request = { ...prompt, steps, tools: toolkit.definitions, allowTools };
        for await (const event of provider.stream(request, attempt.signal)) {
          if (event.type === "usage") {
            usage = addUsage(usage, event.usage);
            continue;
          }
          clearTimeout(firstTokenTimer);
          if (event.type === "tool_calls") {
            calls = event.calls;
            continue;
          }
          const chunk = roundText ? event.text : event.text.trimStart();
          if (!chunk) continue;
          const delta = !roundText && text && !/\n\s*$/.test(text) ? `\n\n${chunk}` : chunk;
          roundText += chunk;
          firstTokenMs ??= elapsed();
          text += delta;
          emit({ type: "delta", text: delta });
        }
        if (!calls.length || !allowTools) break;
        steps.push({ role: "assistant", content: roundText, toolCalls: calls });
        for (const call of calls) {
          steps.push({ role: "tool", toolCallId: call.id, content: await toolkit.run(call, attempt.signal) });
        }
      }
      if (signal.aborted) return result("stopped");
      if (!text) throw new ChatProviderError(`${provider.label} returned an empty reply`);
      return result("complete");
    } catch (error) {
      if (signal.aborted) return result("stopped");
      logger.warn(
        { err: attempt.signal.reason ?? error, provider: provider.id, model: provider.model },
        "Chat provider failed",
      );
      failedProviders.push(provider.id);
      if (text) emit({ type: "reset" });
    } finally {
      clearTimeout(firstTokenTimer);
      signal.removeEventListener("abort", forwardAbort);
    }
  }

  return {
    status: "error",
    provider: null,
    text: "",
    usage: null,
    failedProviders,
    firstTokenMs: null,
    durationMs: elapsed(),
    error: "Every AI model is unavailable right now. Please try again in a moment.",
  };
};
