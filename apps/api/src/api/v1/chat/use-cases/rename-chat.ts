import ChatModel from "../../../../db/models/chat.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { serializeChatForClient } from "../chat.serializer.js";

export const renameChat = async (userId: string, chatId: string, title: string) => {
  const chat = await ChatModel.findOneAndUpdate({ _id: chatId, userId }, { title }, { new: true }).lean();
  if (!chat) throw AppError.notFound("Chat not found");
  return serializeChatForClient(chat);
};
