import { CHAT_MODEL_INFO_TIMEOUT } from "../../config/constants.js";
import { getSettings } from "../settings/index.js";
import { streamOpenAiChat } from "./chat.openai.js";
import type { ChatProvider } from "./chat.types.js";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL_URL = "https://openrouter.ai/api/v1/model";

type OpenRouterModelResponse = {
  data?: { context_length?: number | null; top_provider?: { context_length?: number | null } };
};

const fetchOpenRouterContextWindow = async (apiKey: string, model: string) => {
  const response = await fetch(`${OPENROUTER_MODEL_URL}/${model}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(CHAT_MODEL_INFO_TIMEOUT),
  });
  if (!response.ok) throw new Error(`OpenRouter model request failed with ${response.status}`);
  const { data } = (await response.json()) as OpenRouterModelResponse;
  return data?.top_provider?.context_length ?? data?.context_length ?? null;
};

export const createOpenRouterProvider = ({ apiKey, model }: { apiKey: string; model: string }): ChatProvider => ({
  id: "openrouter",
  label: "OpenRouter",
  model,
  fetchContextWindow: () => fetchOpenRouterContextWindow(apiKey, model),
  stream: (prompt, signal) =>
    streamOpenAiChat(
      {
        label: "OpenRouter",
        url: OPENROUTER_API_URL,
        apiKey,
        model,
        maxOutputTokens: getSettings().chat.maxOutputTokens,
        extraBody: {
          reasoning: { effort: "low", exclude: true },
          provider: {
            sort: "price",
            preferred_min_throughput: 100,
            preferred_max_latency: 2,
            data_collection: "deny",
          },
        },
      },
      prompt,
      signal,
    ),
});
