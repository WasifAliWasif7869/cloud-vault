import { CHAT_LIST_LIMIT } from "../../../../config/constants.js";
import ChatModel from "../../../../db/models/chat.model.js";
import { serializeChatForClient } from "../chat.serializer.js";

export const listChats = async (userId: string) => {
  const chats = await ChatModel.find({ userId }).sort({ lastMessageAt: -1 }).limit(CHAT_LIST_LIMIT).lean();
  return chats.map(serializeChatForClient);
};
