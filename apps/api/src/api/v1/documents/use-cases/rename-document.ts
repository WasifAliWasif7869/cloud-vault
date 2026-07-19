import DocumentsModel from "../../../../db/models/documents.model.js";

export const renameExistingDocument = async ({
  userId,
  documentId,
  name,
}: {
  userId: string;
  documentId: string;
  name: string;
}) => {
  const updatedDoc = DocumentsModel.updateOne({ userId, documentId }, { $set: { name } });
  return updatedDoc;
};
