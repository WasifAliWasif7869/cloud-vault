import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitDocumentsDeleted } from "../../../../types/socket.js";
import { createDriveClientForIntegration } from "../drive.shared.js";

export const deleteDriveIntegrationAndFiles = async (userId: string) => {
  const driveIntegration = await GoogleDriveModel.findOne({ userId });
  if (!driveIntegration) {
    throw AppError.notFound();
  }

  const driveDocs = await DocumentsModel.find({
    userId,
    integrationId: "GoogleDrive",
  })
    .select("documentId thumbnail")
    .lean();

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await driveIntegration.deleteOne({ session });
    await DocumentsModel.deleteMany({ userId, integrationId: "GoogleDrive" }, { session });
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
  if (driveIntegration?.details?.webhook?.id) {
    const drive = createDriveClientForIntegration(driveIntegration);
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({
        requestBody: {
          id: driveIntegration.details!.webhook!.id!,
          resourceId: driveIntegration.details!.webhook!.resourceId!,
        },
      }),
    );
    if (stopErr) console.error(`Failed to stop webhook channel on integration delete:`, stopErr);
  }
};
