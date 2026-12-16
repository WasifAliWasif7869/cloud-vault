import { CHAT_CONTEXT_CHARS } from "../../config/constants.js";
import { getSettings } from "../settings/index.js";
import { streamOpenAiChat } from "./chat.openai.js";
import type { ChatProvider } from "./chat.types.js";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export const createOpenRouterProvider = ({ apiKey, model }: { apiKey: string; model: string }): ChatProvider => ({
  id: "openrouter",
  label: "OpenRouter",
  model,
  contextChars: CHAT_CONTEXT_CHARS.openrouter,
  stream: (prompt, signal) =>
    streamOpenAiChat(
      {
        label: "OpenRouter",
        url: OPENROUTER_API_URL,
        apiKey,
        model,
        maxOutputTokens: getSettings().chat.maxOutputTokens,
        extraBody: {
          reasoning: { effort: "none" },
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
