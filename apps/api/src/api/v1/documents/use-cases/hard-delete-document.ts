import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const hardDeleteTrashedDocument = async ({
  userId,
  documentId,
}: {
  userId: string;
  documentId: string;
}) => {
  const document = await DocumentsModel.findOne({ userId, documentId });
  if (!document) {
    throw AppError.notFound("Document not found");
  }
  if (!document.trashed) {
    throw AppError.badRequest("Document must be trashed before hard deletion");
  }
  await document.deleteOne();
  return document;
};
