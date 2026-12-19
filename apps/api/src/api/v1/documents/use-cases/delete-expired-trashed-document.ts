import DocumentsModel from "../../../../db/models/documents.model.js";
import { logger } from "../../../../lib/logger.js";
import type { DeleteTrashedDocumentPayload } from "../queues/delete-trashed-document.js";
import { deleteDocumentPermanently } from "./delete-document-permanently.js";

export const deleteExpiredTrashedDocument = async ({ userId, documentId }: DeleteTrashedDocumentPayload) => {
  const document = await DocumentsModel.findOne({ userId, documentId, trashed: true }).lean();
  if (!document) {
    logger.info({ documentId }, "Skipping deletion: already deleted or restored");
    return null;
  }
  return await deleteDocumentPermanently({ userId, document });
};
