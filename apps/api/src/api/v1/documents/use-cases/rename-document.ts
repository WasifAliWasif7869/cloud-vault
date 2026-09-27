import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";

export const renameExistingDocument = async ({
  userId,
  documentId,
  name,
}: {
  userId: string;
  documentId: string;
  name: string;
}) => {
  const previousDoc = await DocumentsModel.findOneAndUpdate({ userId, documentId }, { $set: { name } }).lean();
  if (!previousDoc) throw AppError.notFound("Document not found");
  return previousDoc;
};
