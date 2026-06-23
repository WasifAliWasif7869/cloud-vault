import type { QueryFilter } from "mongoose";
import DocumentsModel, { type DocumentsModelType } from "../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../db/models/google-drive.model.js";
import type { UserModelType } from "../../../db/models/user.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID } from "../../../lib/global-functions.js";
import { createMultipartUpload, deleteFileFromBucket, generateUploadPartUrl } from "../../../lib/storage.js";
import type { ListDocumentsParams, UploadDocumentPayload } from "./documents.schema.js";

export const listDocuments = async (user: UserModelType, params: ListDocumentsParams) => {
  const userId = user._id.toString();
  const source = params.source || "all";
  const userSentId = params.parentId;
  const search = params.search;
  const uploadedRootId = user.parentDirectoryId.toString();

  const filterParams: QueryFilter<DocumentsModelType> = { userId };
  if (search) filterParams.name = { $regex: search, $options: "i" }; // 'i' makes it case-insensitive

  if (userSentId) {
    filterParams.parentId = userSentId;
  } else {
    const parentIds: (string | undefined)[] = [];
    if (source === "all" || source === "drive") {
      const driveDoc = await GoogleDriveModel.findOne({ userId }).lean();
      const driveRootId = driveDoc?.details?.driveRootFolderId;
      source === "drive" ? parentIds.push(driveRootId) : parentIds.push(uploadedRootId, driveRootId);
    } else {
      parentIds.push(uploadedRootId);
    }

    filterParams.parentId = { $in: parentIds.filter((v): v is string => !!v) };
  }
  return await DocumentsModel.find(filterParams).sort({ type: -1 }).lean().exec();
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
