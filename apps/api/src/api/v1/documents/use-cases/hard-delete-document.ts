import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { cancelScheduledDeletion } from "../queues/delete-trashed-document.js";
import { deleteDocumentPermanently } from "./delete-document-permanently.js";

export const hardDeleteTrashedDocument = async ({
  userId,
  documentId,
}: {
  userId: string;
  documentId: string;
}) => {
  const document = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (!document) {
    throw AppError.notFound("Document not found");
  }
  if (!document.trashed) {
    throw AppError.badRequest("Document must be trashed before hard deletion");
  }

  await cancelScheduledDeletion({ userId, documentId });
  await deleteDocumentPermanently({ userId, document });
  return document;
};
