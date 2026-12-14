import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const deleteChat = async (userId: string, chatId: string) => {
  const deleted = await ChatModel.findOneAndDelete({ _id: chatId, userId }).lean();
  if (!deleted) throw AppError.notFound("Chat not found");
  await ChatMessageModel.deleteMany({ chatId: deleted._id });
};
