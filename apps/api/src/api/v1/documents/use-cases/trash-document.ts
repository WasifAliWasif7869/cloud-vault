import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { trashDriveFile } from "../../integrations/use-cases/trash-drive-file.js";
import { scheduleDeletion } from "../queues/delete-trashed-document.js";

export const trashExistingDocument = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const document = await DocumentsModel.findOne({ userId, documentId });
  if (!document) {
    throw AppError.notFound("Document not found");
  }

  if (document.source === "GoogleDrive" && document.connectorId) {
    await trashDriveFile({ userId, connectorId: document.connectorId.toString(), fileId: documentId });
  }

  document.trashed = true;
  document.trashedAt = new Date();
  await document.save();

  await scheduleDeletion({ userId, documentId });
  return document;
};
