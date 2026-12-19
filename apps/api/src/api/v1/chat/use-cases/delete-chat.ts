import ChatModel from "../../../../db/models/chat.model.js";
import ChatMessageModel from "../../../../db/models/chat-message.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { logger } from "../../../../lib/logger.js";
import { deleteFolderFromBucket } from "../../../../lib/storage.js";
import { chatImageKey } from "../tools/generate-image.js";

export const deleteChat = async (userId: string, chatId: string) => {
  const deleted = await ChatModel.findOneAndDelete({ _id: chatId, userId }).lean();
  if (!deleted) throw AppError.notFound("Chat not found");
  await ChatMessageModel.deleteMany({ chatId: deleted._id });
  await deleteFolderFromBucket(chatImageKey(userId, chatId)).catch((error) =>
    logger.error({ err: error, chatId }, "Failed to delete chat images"),
  );
};
