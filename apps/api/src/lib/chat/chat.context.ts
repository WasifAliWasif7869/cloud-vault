import {
  CHAT_CONTEXT_SAFETY_SHARE,
  CHAT_CONTEXT_WINDOW_RETRY_TTL,
  CHAT_CONTEXT_WINDOW_TTL,
  CHAT_DEFAULT_CONTEXT_TOKENS,
  CHAT_PROMPT_TOKEN_CAP,
} from "../../config/constants.js";
import { logger } from "../../lib/logger.js";
import { tryFn } from "../global-functions.js";
import { getSettings } from "../settings/index.js";
import type { ChatProvider } from "./chat.types.js";

const windows = new Map<string, { tokens: Promise<number>; expiresAt: number }>();

const lookupContextWindow = async (provider: ChatProvider) => {
  const key = `${provider.id}:${provider.model}`;
  const [error, tokens] = await tryFn(provider.fetchContextWindow);
  if (tokens) return tokens;
  logger.warn(
    { err: error, provider: provider.label, model: provider.model, fallbackTokens: CHAT_DEFAULT_CONTEXT_TOKENS },
    "Couldn't read the context window, using the default",
  );
  windows.set(key, {
    tokens: Promise.resolve(CHAT_DEFAULT_CONTEXT_TOKENS),
    expiresAt: Date.now() + CHAT_CONTEXT_WINDOW_RETRY_TTL,
  });
  return CHAT_DEFAULT_CONTEXT_TOKENS;
};

export const getContextWindow = (provider: ChatProvider) => {
  const key = `${provider.id}:${provider.model}`;
  const cached = windows.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.tokens;
  const tokens = lookupContextWindow(provider);
  windows.set(key, { tokens, expiresAt: Date.now() + CHAT_CONTEXT_WINDOW_TTL });
  return tokens;
};

export const getPromptBudget = async (provider: ChatProvider) => {
  const window = await getContextWindow(provider);
  const available = Math.floor(window * (1 - CHAT_CONTEXT_SAFETY_SHARE)) - getSettings().chat.maxOutputTokens;
  const cap = CHAT_PROMPT_TOKEN_CAP[provider.id];
  return Math.max(0, cap === null ? available : Math.min(available, cap));
};
