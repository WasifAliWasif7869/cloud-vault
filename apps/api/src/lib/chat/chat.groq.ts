import { CHAT_CONTEXT_CHARS, CHAT_MAX_OUTPUT_TOKENS } from "../../config/constants.js";
import { streamOpenAiChat } from "./chat.openai.js";
import type { ChatProvider } from "./chat.types.js";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

export const createGroqProvider = ({ apiKey, model }: { apiKey: string; model: string }): ChatProvider => ({
  id: "groq",
  label: "Groq",
  model,
  contextChars: CHAT_CONTEXT_CHARS.groq,
  stream: (prompt, signal) =>
    streamOpenAiChat(
      {
        label: "Groq",
        url: GROQ_API_URL,
        apiKey,
        model,
        maxOutputTokens: CHAT_MAX_OUTPUT_TOKENS,
        extraBody: { reasoning_effort: "none" },
      },
      prompt,
      signal,
    ),
});
