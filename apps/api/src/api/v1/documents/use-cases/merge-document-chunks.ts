import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import { createDriveDocumentFromUpload } from "../../integrations/use-cases/create-drive-document-from-upload.js";
import type { StitchDocumentPayload } from "../documents.schema.js";
import { generateThumbnailQueue } from "../queues/generate-thumbnail.js";

export const mergeDocumentChunks = async ({
  id,
  userId,
  driveFileId,
}: {
  id: string;
  userId: string;
  driveFileId?: StitchDocumentPayload["driveFileId"];
}) => {
  const file = await UploadingDocuments.findOne({ _id: id, userId });
  if (!file) {
    throw AppError.notFound();
  }

  if (file.source === "drive") {
    if (!driveFileId) {
      throw AppError.badRequest("Drive file details are required");
    }
    const driveDocument = await createDriveDocumentFromUpload({ userId, fileId: driveFileId });
    await file.deleteOne();
    return driveDocument;
  }

  const uploadId = file.uploadId!;
  const res = await storage.completeMultiPartUpload({ bucketKey: file.bucketKey!, uploadId, hash: file.hash });
  if (!res) throw AppError.badRequest("Invalid Upload Id");

  const mimeType = file.mimeType || (await storage.detectMimeTypeFromKey(file.bucketKey!));

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, document] = await tryFn(async () => {
    const data = await DocumentsModel.insertOne(
      {
        documentId: new mongoose.Types.ObjectId().toString(),
        fileExtension: file.fileExtension,
        name: file.name,
        fileUri: file.bucketKey!,
        hash: file.hash,
        integrationId: "uploaded",
        mimeType,
        userId: file.userId,
        size: file.size,
        parentId: file.parentId,
        type: "file",
      },
      { session },
    );
    await file.deleteOne({ session });
    await session.commitTransaction();
    await session.endSession();

    return data;
  });

  if (error) {
    await session.abortTransaction();
    await session.endSession();
    throw error;
  }

  await generateThumbnailQueue.add("generateThumbnail", document);

  return res;
};
