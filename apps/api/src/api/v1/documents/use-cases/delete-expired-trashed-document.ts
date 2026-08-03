import DocumentsModel from "../../../../db/models/documents.model.js";
import type { DeleteTrashedDocumentPayload } from "../queues/delete-trashed-document.js";
import { deleteDocumentPermanently } from "./delete-document-permanently.js";

export const deleteExpiredTrashedDocument = async ({ userId, documentId }: DeleteTrashedDocumentPayload) => {
  const document = await DocumentsModel.findOne({ userId, documentId, trashed: true }).lean();
  if (!document) {
    console.info(`Skipping deletion of document ${documentId}: already deleted or restored`);
    return null;
  }
  return await deleteDocumentPermanently({ userId, document });
};
