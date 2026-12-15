import { AppError } from "../../../../lib/app-error.js";
import { generateUUID } from "../../../../lib/global-functions.js";
import * as storage from "../../../../lib/storage.js";
import type { UploadDocumentPayload } from "../documents.schema.js";

export const createUploadUrls = async (payload: UploadDocumentPayload, userId: string) => {
  const { totalParts, filename, mimeType } = payload;

  const bucketPath = `documents/${userId}/${generateUUID()}-${filename}`;

  const uploadId = await storage.createMultipartUpload(bucketPath, mimeType);
  if (!uploadId) {
    throw AppError.internal("Unable to initiate upload");
  }

  const urls = [];
  for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
    const url = await storage.generateUploadPartUrl(bucketPath, uploadId, partNumber);
    if (!url) {
      throw AppError.internal(`Unable to generate upload url for part ${partNumber}`);
    }
    urls.push({ partNumber, url });
  }

  return urls;
};
