import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { CHAT_FILES_CONTEXT_SHARE, CHAT_TITLE_MAX_LENGTH } from "../../../config/constants.js";
import type { ChatAttachment, ChatBlock } from "../../../db/models/chat-message.model.js";
import { estimateTokens, estimateTurnTokens, tokensToChars } from "../../../lib/chat/chat.tokens.js";
import type { ChatPrompt, ChatStep, ChatTurn } from "../../../lib/chat/chat.types.js";
import { formatBillingDate } from "../../../lib/emails/email.utils.js";
import { formatBytes } from "../../../lib/global-functions.js";
import { actionDestination } from "./tools/show-action.js";

const SYSTEM_PROMPT = [
  "You are CloudVault Assistant, a helpful AI built into the CloudVault cloud storage app.",
  "Answer clearly and concisely in Markdown, using headings, lists, tables and fenced code blocks when they help.",
  "Keep track of the whole conversation so follow-up questions are answered in context.",
  "You have tools: use them instead of guessing whenever the user wants to find their files, create an image,",
  "go somewhere in the app or upgrade, or asks about their storage, recent activity, or CloudVault's features and plans.",
  "Whenever the user wants to upgrade, change plan, get more storage or open a part of the app, also call show_action so they get a button to click.",
  "Never invent file names, features, prices or settings. Only describe actions as done after a tool confirms them.",
  "Writing that you searched, created an image or added a button does nothing: you must call the tool every time, even if you did something similar earlier.",
  "Files, images and buttons from tools appear in the chat on their own, so never say where they are (above, below, here).",
].join(" ");

const FILES_PROMPT = [
  "The user attached the files below to this conversation.",
  "Ground your answers in their contents, mention which file you are drawing from,",
  "and say plainly when the files don't contain the answer instead of guessing.",
].join(" ");

const USER_PROMPT =
  "Details about the signed-in user you're talking to. Use them when relevant, such as questions about their name, plan, storage or files, and don't recite them otherwise.";

export type ChatUserContext = {
  name: string;
  timezone: string;
  subscription: AuthUserType["subscription"];
  storage: { used: number; total: number; available: number };
  counts: { files: number; folders: number; trashedFiles: number };
};

const planLine = ({
  name,
  billingPeriod,
  status,
  cancelAtPeriodEnd,
  currentPeriodEnd,
}: AuthUserType["subscription"]) => {
  const details = [billingPeriod, status].filter(Boolean).join(", ");
  const period = currentPeriodEnd
    ? `, ${cancelAtPeriodEnd ? "ends" : "renews"} on ${formatBillingDate(currentPeriodEnd)}`
    : "";
  return `${name}${details ? ` (${details})` : ""}${period}`;
};

const renderUser = ({ name, timezone, subscription, storage, counts }: ChatUserContext) => {
  const percentUsed = storage.total > 0 ? ((storage.used / storage.total) * 100).toFixed(1) : "0";
  return [
    USER_PROMPT,
    `- Name: ${name}`,
    `- Plan: ${planLine(subscription)}`,
    `- Storage: ${formatBytes(storage.used)} of ${formatBytes(storage.total)} used (${percentUsed}%), ${formatBytes(storage.available)} free`,
    `- Files: ${counts.files} files in ${counts.folders} folders, ${counts.trashedFiles} in trash`,
    `- Now: ${format(new TZDate(Date.now(), timezone), "EEE, MMM d, yyyy h:mm a")} (${timezone})`,
  ].join("\n");
};

const replayBlock = (block: ChatBlock) => {
  if (block.type === "files") {
    return {
      name: "search_files",
      args: { query: block.query },
      result: `Showed ${block.files.length} files: ${block.files.map(({ name }) => name).join(", ")}`,
    };
  }
  if (block.type === "image") {
    return { name: "generate_image", args: { prompt: block.prompt }, result: "The image was created and shown." };
  }
  return {
    name: "show_action",
    args: { destination: actionDestination(block.app, block.section) },
    result: `A "${block.label}" button was shown.`,
  };
};

export const replayBlocks = (messageId: string, blocks: ChatBlock[]): ChatStep[] => {
  if (!blocks.length) return [];
  const calls = blocks.map((block, index) => ({ id: `${messageId}_${index}`, ...replayBlock(block) }));
  return [
    {
      role: "assistant",
      content: "",
      toolCalls: calls.map(({ id, name, args }) => ({ id, name, arguments: JSON.stringify(args) })),
    },
    ...calls.map(({ id, result }): ChatStep => ({ role: "tool", toolCallId: id, content: result })),
  ];
};

const escapeAttribute = (value: string) => value.replace(/[&"<>]/g, (char) => `&#${char.charCodeAt(0)};`);

export const chatTitle = (content: string) => {
  const line = content.replace(/\s+/g, " ").trim();
  return line.length > CHAT_TITLE_MAX_LENGTH ? `${line.slice(0, CHAT_TITLE_MAX_LENGTH - 1)}…` : line;
};

export const uniqueAttachments = (attachments: ChatAttachment[]) => {
  const byKey = new Map<string, ChatAttachment>();
  for (const attachment of attachments) {
    byKey.set(attachment.documentId ?? `${attachment.name}:${attachment.size}`, attachment);
  }
  return [...byKey.values()];
};

const allocate = (lengths: number[], budget: number) => {
  const shares = new Array<number>(lengths.length).fill(0);
  const order = lengths.map((_, index) => index).sort((a, b) => (lengths[a] ?? 0) - (lengths[b] ?? 0));
  let remaining = budget;
  order.forEach((index, position) => {
    const share = Math.min(lengths[index] ?? 0, Math.floor(remaining / (order.length - position)));
    shares[index] = share;
    remaining -= share;
  });
  return shares;
};

const renderFiles = (attachments: ChatAttachment[], shares: number[]) =>
  attachments.map((file, index) => {
    const share = shares[index] ?? 0;
    const truncated = file.truncated || share < file.text.length;
    const note = truncated ? ' truncated="true"' : "";
    return `<file name="${escapeAttribute(file.name)}" type="${escapeAttribute(file.mimeType ?? "unknown")}"${note}>\n${file.text.slice(0, share)}\n</file>`;
  });

const mergeTurns = (turns: ChatTurn[]) =>
  turns.reduce<ChatTurn[]>((merged, turn) => {
    const last = merged.at(-1);
    if (last?.role === turn.role) {
      last.content = [last.content, turn.content].filter(Boolean).join("\n\n");
      last.steps = [...(last.steps ?? []), ...(turn.steps ?? [])];
    } else merged.push({ ...turn });
    return merged;
  }, []);

const fitHistory = (history: ChatTurn[], budget: number) => {
  const kept: ChatTurn[] = [];
  let used = 0;
  for (const turn of [...history].reverse()) {
    const tokens = estimateTurnTokens(turn);
    if (kept.length && used + tokens > budget) break;
    kept.unshift(turn);
    used += tokens;
  }
  while (kept[0]?.role === "assistant") kept.shift();
  return kept;
};

export const buildChatPrompt = (
  history: ChatTurn[],
  attachments: ChatAttachment[],
  user: ChatUserContext,
  budgetTokens: number,
): ChatPrompt => {
  const shares = allocate(
    attachments.map((file) => file.text.length),
    tokensToChars(Math.floor(budgetTokens * CHAT_FILES_CONTEXT_SHARE)),
  );
  const files = renderFiles(attachments, shares);
  const system = [SYSTEM_PROMPT, renderUser(user), ...(files.length ? [FILES_PROMPT, files.join("\n\n")] : [])].join(
    "\n\n",
  );
  const merged = mergeTurns(history);
  const turns = fitHistory(merged, Math.max(0, budgetTokens - estimateTokens(system)));
  const truncated =
    shares.some((share, index) => share < (attachments[index]?.text.length ?? 0)) || turns.length < merged.length;
  return { system, turns, truncated };
};
