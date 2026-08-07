import { findDriveConnector } from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForConnector, toDocumentInsertOp } from "../drive.shared.js";

export const createDriveDocumentFromUpload = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const connector = await findDriveConnector(userId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");

  const drive = createDriveClientForConnector(connector);
  const { data: file } = await drive.files.get({
    fileId,
    fields: "id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed",
  });

  await DocumentsModel.bulkWrite([toDocumentInsertOp(userId, file)], { ordered: false });
  return file;
};
