import type { Request, Response } from "express";
import { logger } from "../../../lib/logger.js";
import { checkStorageAlert } from "../../../lib/notifications/storage-alert.js";
import { documentTarget, recordActivity } from "../activity/activity.shared.js";
import type { ChatParams, RenameChatParams, SaveChatImageParams, SendMessageParams } from "./chat.schema.js";
import { serializeChatForClient, serializeChatMessageForClient } from "./chat.serializer.js";
import { resolveChatBlocks } from "./chat-blocks.shared.js";
import { openEventStream } from "./chat-stream.shared.js";
import { deleteChat } from "./use-cases/delete-chat.js";
import { listChatMessages } from "./use-cases/list-chat-messages.js";
import { listChatModels } from "./use-cases/list-chat-models.js";
import { listChats } from "./use-cases/list-chats.js";
import { prepareChatTurn } from "./use-cases/prepare-chat-turn.js";
import { renameChat } from "./use-cases/rename-chat.js";
import { replyToChat } from "./use-cases/reply-to-chat.js";
import { saveChatImage } from "./use-cases/save-chat-image.js";

export const listMyChats = async (req: Request, res: Response) => {
  const chats = await listChats(req.user._id);
  return res.ok({ message: "Chats Fetched Successfully!!", chats });
};

export const listModels = async (_req: Request, res: Response) => {
  return res.ok({ message: "Chat Models Fetched Successfully!!", models: listChatModels() });
};

export const listMessages = async (req: Request, res: Response) => {
  const { chatId } = req.body as ChatParams;
  const { chat, messages } = await listChatMessages(req.user._id, chatId);
  return res.ok({ message: "Chat Messages Fetched Successfully!!", chat, messages });
};

export const sendMessage = async (req: Request, res: Response) => {
  const controller = new AbortController();
  res.on("close", () => controller.abort());

  const turn = await prepareChatTurn(req.user, req.body as SendMessageParams);
  const stream = openEventStream(res);
  stream.send("chat", {
    chat: serializeChatForClient(turn.chat),
    userMessage: serializeChatMessageForClient(turn.userMessage, await resolveChatBlocks(req.user._id, [])),
  });

  try {
    const reply = await replyToChat(turn, { user: req.user, timezone: req.timezone }, controller.signal, (event) =>
      stream.send(event.type, event),
    );
    stream.send("done", { message: reply });
  } catch (error) {
    logger.error({ err: error }, "Chat reply failed");
    stream.send("error", { message: "The reply couldn't be saved. Please try again." });
  } finally {
    stream.close();
  }
};

export const renameMyChat = async (req: Request, res: Response) => {
  const { chatId, title } = req.body as RenameChatParams;
  const chat = await renameChat(req.user._id, chatId, title);
  return res.ok({ message: "Chat Renamed Successfully!!", chat });
};

export const deleteMyChat = async (req: Request, res: Response) => {
  const { chatId } = req.body as ChatParams;
  await deleteChat(req.user._id, chatId);
  return res.ok({ message: "Chat Deleted Successfully!!" });
};

export const saveImage = async (req: Request, res: Response) => {
  const { document, created } = await saveChatImage(req.user, req.body as SaveChatImageParams);
  if (created) {
    await recordActivity(req, {
      action: "file.uploaded",
      target: documentTarget(document),
      metadata: { size: document.size },
    });
    void checkStorageAlert(req.user._id);
  }
  return res.ok({ message: "Image Saved Successfully!!", documentId: document.documentId });
};
