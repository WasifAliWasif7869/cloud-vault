import DocumentsModel from "../../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { createDriveClientForIntegration, toDocumentInsertOp } from "../drive.shared.js";

export const createDriveDocumentFromUpload = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const { data: file } = await drive.files.get({
    fileId,
    fields: "id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed",
  });

  await DocumentsModel.bulkWrite([toDocumentInsertOp(userId, file)], { ordered: false });
  return file;
};
