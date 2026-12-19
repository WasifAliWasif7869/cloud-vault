import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitDocumentsDeleted } from "../../../../types/socket.js";
import { releaseFileReferences } from "../../documents/files.shared.js";
import { createDriveClientForConnector, getOwnedDriveConnector } from "../drive.shared.js";

export const deleteDriveConnectorAndFiles = async (userId: string, connectorId: string) => {
  const driveConnector = await getOwnedDriveConnector(userId, connectorId);

  const driveDocs = await DocumentsModel.find({
    userId,
    connectorId: driveConnector._id,
  })
    .select("documentId thumbnail fileId")
    .lean();

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await driveConnector.deleteOne({ session });
    await DocumentsModel.deleteMany({ userId, connectorId: driveConnector._id }, { session });
    await UploadingDocuments.deleteMany({ userId, connectorId: driveConnector._id }, { session });
  });
  session.endSession();

  for (const doc of driveDocs) {
    if (doc.thumbnail?.startsWith("thumbnails/"))
      await bucketFileCleaner.add("bucketFileCleaner", { key: doc.thumbnail });
  }
  await releaseFileReferences(driveDocs.flatMap((doc) => (doc.fileId ? [doc.fileId] : [])));
  emitDocumentsDeleted(
    userId,
    driveDocs.map((doc) => doc.documentId).filter((id): id is string => !!id),
  );
  if (driveConnector.webhook?.id && driveConnector.webhook?.resourceId) {
    const drive = createDriveClientForConnector(driveConnector);
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({
        requestBody: {
          id: driveConnector.webhook!.id!,
          resourceId: driveConnector.webhook!.resourceId!,
        },
      }),
    );
    if (stopErr) logger.error({ err: stopErr }, "Failed to stop webhook channel on connector delete");
  }
  return driveConnector;
};
