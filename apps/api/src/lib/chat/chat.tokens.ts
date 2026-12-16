import { CHAT_CHARS_PER_TOKEN, CHAT_MESSAGE_OVERHEAD_TOKENS } from "../../config/constants.js";
import type { ChatStep, ChatTurn } from "./chat.types.js";

export const estimateTokens = (text: string) => Math.ceil(text.length / CHAT_CHARS_PER_TOKEN);

export const tokensToChars = (tokens: number) => tokens * CHAT_CHARS_PER_TOKEN;

const estimateStepTokens = (step: ChatStep) => CHAT_MESSAGE_OVERHEAD_TOKENS + estimateTokens(JSON.stringify(step));

export const estimateTurnTokens = (turn: ChatTurn) =>
  CHAT_MESSAGE_OVERHEAD_TOKENS +
  estimateTokens(turn.content) +
  (turn.steps ?? []).reduce((sum, step) => sum + estimateStepTokens(step), 0);
