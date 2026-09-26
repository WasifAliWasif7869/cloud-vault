import DocumentsModel from "../../../../db/models/documents.model.js";
import { emitProcessingProgress } from "../../../../types/socket.js";

export const broadcastProcessingProgress = async (fileId: string, progress: number) => {
  const documents = await DocumentsModel.find({ fileId }).select("userId documentId").lean();
  const byUser = new Map<string, string[]>();
  for (const document of documents) {
    if (!document.documentId) continue;
    const userId = document.userId.toString();
    byUser.set(userId, [...(byUser.get(userId) ?? []), document.documentId]);
  }
  for (const [userId, documentIds] of byUser) {
    emitProcessingProgress(userId, { documentIds, progress });
  }
};
