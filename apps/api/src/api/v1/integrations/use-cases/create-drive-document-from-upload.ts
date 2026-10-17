import DocumentsModel from "../../../../db/models/documents.model.js";
import { emitDriveSyncUpdated } from "../../../../types/socket.js";
import {
  createDriveClientForConnector,
  DRIVE_FILE_FIELDS,
  getOwnedDriveConnector,
  toDocumentInsertOp,
} from "../drive.shared.js";
import { enqueuePendingDriveMirrors } from "../queues/drive-mirror.js";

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
    fields: DRIVE_FILE_FIELDS,
  });

  await DocumentsModel.bulkWrite([toDocumentInsertOp(connector, file)], { ordered: false });
  await enqueuePendingDriveMirrors(connectorId, userId, [fileId]);
  emitDriveSyncUpdated(userId, connectorId);
  return file;
};
