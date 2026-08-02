import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const restoreExistingDocument = async ({
  userId,
  documentId,
}: {
  userId: string;
  documentId: string;
}) => {
  const document = await DocumentsModel.findOne({ documentId, userId });
  if (!document) {
    throw AppError.notFound("Document not found");
  }
  if (!document.trashed) {
    throw AppError.badRequest("Document is not in trash");
  }
  document.trashed = false;
  await document.save();
  return document;
};
