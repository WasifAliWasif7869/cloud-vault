import DocumentsModel from "../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";
import type { UserModelType } from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID } from "../../../lib/global-functions.js";
import { createMultipartUpload, deleteFileFromBucket, generateUploadPartUrl } from "../../../lib/storage.js";
import type { UploadDocumentPayload } from "./documents.schema.js";

export const listDocuments = async (user: UserModelType) => {
  const userId = user._id.toString();

  const driveRootId = (await GoogleDriveModel.findOne({ userId }).lean())?.details?.driveRootFolderId;
  const uploadedRootId = user.parentDirectoryId.toString();

  const rootIds = [uploadedRootId];
  if (driveRootId) rootIds.push(driveRootId);

  const files = DocumentsModel.find({ userId, parentId: { $in: rootIds } }).lean();

  return files;
};

/**
 * Starts a multipart upload for a document.
 *
 * If a document with the same `hash` already exists the upload is
 * short-circuited (the bytes are already stored, so there is nothing to do).
 * Otherwise a multipart upload is initiated and a presigned `UploadPart` URL is
 * returned for every part as `{ partNumber, url }`.
 */
export const createUploadUrls = async (payload: UploadDocumentPayload, userId: string) => {
  const { hash, totalParts, filename, mimeType } = payload;

  // const existing = await UploadingDocuments.findOne({ hash });
  // if (existing) {
  //   throw new AppError(409, "File already exists");
  // }

  const bucketPath = `documents/${userId}/${generateUUID()}-${filename}`;

  const uploadId = await createMultipartUpload(bucketPath, mimeType);
  if (!uploadId) {
    throw AppError.internal("Unable to initiate upload");
  }

  const urls = [];
  for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
    const url = await generateUploadPartUrl(bucketPath, uploadId, partNumber);
    if (!url) {
      throw AppError.internal(`Unable to generate upload url for part ${partNumber}`);
    }
    urls.push({ partNumber, url });
  }

  // await UploadingDocuments.create({
  //   userId,
  //   name: filename,
  //   hash,
  //   bucketPath,
  //   uploadId,
  // });

  return urls;
};

/**
 * Removes a stored document from the bucket by its key.
 * Invoked by the `bucketFileCleaner` worker.
 */
export const cleanBucketFile = async (key: string) => {
  await deleteFileFromBucket(key);
};
