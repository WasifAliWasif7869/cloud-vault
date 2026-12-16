import { CHAT_MODEL_INFO_TIMEOUT } from "../../config/constants.js";
import { getSettings } from "../settings/index.js";
import { streamOpenAiChat } from "./chat.openai.js";
import type { ChatProvider } from "./chat.types.js";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";

type GroqModelsResponse = { data?: { id: string; context_window?: number }[] };

const fetchGroqContextWindow = async (apiKey: string, model: string) => {
  const response = await fetch(GROQ_MODELS_URL, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(CHAT_MODEL_INFO_TIMEOUT),
  });
  if (!response.ok) throw new Error(`Groq models request failed with ${response.status}`);
  const body = (await response.json()) as GroqModelsResponse;
  return body.data?.find((item) => item.id === model)?.context_window ?? null;
};

export const createGroqProvider = ({ apiKey, model }: { apiKey: string; model: string }): ChatProvider => ({
  id: "groq",
  label: "Groq",
  model,
  fetchContextWindow: () => fetchGroqContextWindow(apiKey, model),
  stream: (prompt, signal) =>
    streamOpenAiChat(
      {
        label: "Groq",
        url: GROQ_API_URL,
        apiKey,
        model,
        maxOutputTokens: getSettings().chat.maxOutputTokens,
        extraBody: { reasoning_effort: "none" },
      },
      prompt,
      signal,
    ),
});
