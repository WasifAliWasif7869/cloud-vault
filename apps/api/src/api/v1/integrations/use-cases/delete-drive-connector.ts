import mongoose from "mongoose";
import { findDriveConnector } from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitDocumentsDeleted } from "../../../../types/socket.js";
import { createDriveClientForConnector } from "../drive.shared.js";

export const deleteDriveConnectorAndFiles = async (userId: string) => {
  const driveConnector = await findDriveConnector(userId);
  if (!driveConnector) {
    throw AppError.notFound();
  }

  const driveDocs = await DocumentsModel.find({
    userId,
    connectorId: "GoogleDrive",
  })
    .select("documentId thumbnail")
    .lean();

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await driveConnector.deleteOne({ session });
    await DocumentsModel.deleteMany({ userId, connectorId: "GoogleDrive" }, { session });
  });
  session.endSession();

  for (const doc of driveDocs) {
    if (doc.thumbnail?.startsWith("thumbnails/"))
      await bucketFileCleaner.add("bucketFileCleaner", { key: doc.thumbnail });
  }
  emitDocumentsDeleted(
    userId,
    driveDocs.map((doc) => doc.documentId).filter((id): id is string => !!id),
  );
  if (driveConnector?.webhook?.id) {
    const drive = createDriveClientForConnector(driveConnector);
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({
        requestBody: {
          id: driveConnector.webhook!.id!,
          resourceId: driveConnector.webhook!.resourceId!,
        },
      }),
    );
    if (stopErr) console.error(`Failed to stop webhook channel on connector delete:`, stopErr);
  }
};
