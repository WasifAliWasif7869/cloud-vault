import type { Part } from "@aws-sdk/client-s3";
import mongoose from "mongoose";
import { DOCUMENT_CHUNK_SIZE } from "../../../../config/constants.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { AppError } from "../../../../lib/app-error.js";
import { tryFn } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import { createDriveDocumentFromUpload } from "../../integrations/use-cases/create-drive-document-from-upload.js";
import type { StitchDocumentPayload } from "../documents.schema.js";
import { initialFileStatus, syncFileCounts, UNVERIFIABLE_UPLOAD_MESSAGE } from "../files.shared.js";
import { computeChecksumQueue } from "../queues/compute-checksum.js";
import { generateThumbnailQueue } from "../queues/generate-thumbnail.js";

const partsMatchFile = (parts: Part[], size: number, partCount: number) => {
  if (parts.length !== partCount) return false;
  return parts.every((part, index) => {
    const expectedSize = index === partCount - 1 ? size - index * DOCUMENT_CHUNK_SIZE : DOCUMENT_CHUNK_SIZE;
    return part.PartNumber === index + 1 && part.Size === expectedSize;
  });
};

export const mergeDocumentChunks = async ({
  id,
  userId,
  driveFileId,
}: {
  id: string;
  userId: string;
  driveFileId?: StitchDocumentPayload["driveFileId"];
}) => {
  const file = await UploadingDocuments.findOne({ _id: id, userId }).select("+partHashes");
  if (!file) {
    throw AppError.notFound();
  }

  if (file.source === "drive") {
    if (!driveFileId) {
      throw AppError.badRequest("Drive file details are required");
    }
    if (!file.connectorId) {
      throw AppError.badRequest("Upload is not linked to a Google Drive connector");
    }
    const driveDocument = await createDriveDocumentFromUpload({
      userId,
      connectorId: file.connectorId.toString(),
      fileId: driveFileId,
    });
    await file.deleteOne();
    return {
      documentId: driveDocument.id ?? null,
      name: driveDocument.name ?? file.name,
      type: "file",
      mimeType: driveDocument.mimeType ?? file.mimeType,
      source: "GoogleDrive",
      parentId: driveDocument.parents?.[0] ?? file.parentId,
      size: file.size,
    };
  }

  const uploadId = file.uploadId!;
  const bucketKey = file.bucketKey!;
  if (!file.partHashes?.length) throw AppError.badRequest(UNVERIFIABLE_UPLOAD_MESSAGE);
  const parts = await storage.getUploadedParts({ bucketKey, uploadId });
  if (!partsMatchFile(parts, file.size, file.partHashes.length)) {
    throw AppError.badRequest("The upload is incomplete or does not match the file");
  }
  await storage.completeMultiPartUpload({ bucketKey, uploadId, parts });

  const mimeType = file.mimeType || (await storage.detectMimeTypeFromKey(file.bucketKey!));

  const storedFile = await FileModel.insertOne({
    hash: file.hash,
    size: file.size,
    mimeType,
    bucketKey: file.bucketKey!,
    status: initialFileStatus(mimeType),
    refCount: 0,
    userCount: 0,
  });

  const session = await mongoose.startSession();
  session.startTransaction();
  const [error, document] = await tryFn(async () => {
    const data = await DocumentsModel.insertOne(
      {
        documentId: new mongoose.Types.ObjectId().toString(),
        fileExtension: file.fileExtension,
        name: file.name,
        fileId: storedFile._id,
        source: "uploaded",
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
    await FileModel.deleteOne({ _id: storedFile._id });
    throw error;
  }

  await syncFileCounts(storedFile._id);
  await generateThumbnailQueue.add("generateThumbnail", { fileId: storedFile._id.toString() });
  await computeChecksumQueue.add("computeChecksum", { fileId: storedFile._id.toString() });

  return document;
};
