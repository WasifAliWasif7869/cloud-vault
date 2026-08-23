import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { cancelDriveResumableUpload } from "../../integrations/use-cases/cancel-drive-resumable-upload.js";

export const terminateFileUpload = async ({ id, userId }: { id: string; userId: string }) => {
  const file = await UploadingDocuments.findOne({ _id: id, userId });
  if (!file) {
    throw AppError.notFound();
  }

  if (file.source === "drive") {
    if (file.sessionUrl && file.connectorId) {
      await cancelDriveResumableUpload({
        userId,
        connectorId: file.connectorId.toString(),
        sessionUrl: file.sessionUrl,
      });
    }
  } else {
    await storage.abortMultiPartUpload({ bucketKey: file.bucketKey!, uploadId: file.uploadId! });
  }

  await file.deleteOne();
  return file;
};
