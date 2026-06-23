import DocumentsModel from "../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";
import type { UserModelType } from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID } from "../../../lib/global-functions.js";
import { createMultipartUpload, deleteFileFromBucket, generateUploadPartUrl } from "../../../lib/storage.js";
import type { ListDocumentsParams, UploadDocumentPayload } from "./documents.schema.js";

export const listDocuments = async (user: UserModelType, params: ListDocumentsParams) => {
  const userId = user._id.toString();
  const source = params.source ? params.source : undefined;
  const userSentId = params.parentId;
  const search = params.search;
  const uploadedRootId = user.parentDirectoryId.toString();
  const userFolderId = userSentId ?? uploadedRootId;

  const parentIds = [];

  const query = DocumentsModel.find({ userId, name: { $regex: search } });

  if (userSentId) {
    const files = await query.find({ parentId: userSentId }).sort({ type: -1 }).lean().exec();
    return files;
  }
  if (source === "all" || source === "drive") {
    const driveRootId = (await GoogleDriveModel.findOne({ userId }).lean())?.details?.driveRootFolderId;
    source === "drive" ? parentIds.push(driveRootId) : parentIds.push(userFolderId, driveRootId);
  } else if (source === "local") {
    parentIds.push(userFolderId);
  }
  const files = await query
    .find({ parentId: { $in: parentIds.filter((v): v is string => !!v) } })
    .sort({ type: -1 })
    .lean()
    .exec();
  return files;
};

export const createUploadUrls = async (payload: UploadDocumentPayload, userId: string) => {
  const { totalParts, filename, mimeType } = payload;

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

  return urls;
};

export const deleteBucketFile = async (key: string) => {
  await deleteFileFromBucket(key);
};
