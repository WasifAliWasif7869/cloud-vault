import DocumentsModel from "../../../../db/models/documents.model.js";
import { createDriveClientForConnector, getOwnedDriveConnector, toDocumentInsertOp } from "../drive.shared.js";

export const createDriveDocumentFromUpload = async ({
  userId,
  connectorId,
  fileId,
}: {
  userId: string;
  connectorId: string;
  fileId: string;
}) => {
  const connector = await getOwnedDriveConnector(userId, connectorId);

  const drive = createDriveClientForConnector(connector);
  const { data: file } = await drive.files.get({
    fileId,
    fields:
      "id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, md5Checksum, starred, trashed",
  });

  await DocumentsModel.bulkWrite([toDocumentInsertOp(connector, file)], { ordered: false });
  return file;
};
