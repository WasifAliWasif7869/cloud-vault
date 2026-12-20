import { DOCUMENT_CHUNK_SIZE } from "../../../../config/constants.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UploadingDocuments from "../../../../db/models/uploading-documents.js";
import { AppError } from "../../../../lib/app-error.js";
import { contentHashFromPartHashes } from "../../../../lib/content-hash.js";
import { generateUUID } from "../../../../lib/global-functions.js";
import { assertFeatureEnabled, assertFileSizeAllowed } from "../../../../lib/limits/index.js";
import * as storage from "../../../../lib/storage.js";
import { getOwnedDriveConnector } from "../../integrations/drive.shared.js";
import { createDriveResumableUpload } from "../../integrations/use-cases/create-drive-resumable-upload.js";
import type { InitiateUploadPayload } from "../documents.schema.js";
import { assertStorageQuota, findOwnDocumentByHash } from "../files.shared.js";

export const initiateFileUpload = async (
  data: InitiateUploadPayload & { user: AuthUserType; userId: string; userParentId: string },
) => {
  const { hash, partHashes, user, userId, name, size, mimeType, parentId, userParentId, source, connectorId } = data;
  assertFileSizeAllowed(user, size);

  if (source === "drive") {
    assertFeatureEnabled("googleDrive");
    if (!connectorId) {
      throw AppError.badRequest("connectorId is required for Google Drive uploads");
    }
    const connector = await getOwnedDriveConnector(userId, connectorId);

    const existingDoc = await DocumentsModel.findOne({ userId, hash, connectorId: connector._id });
    if (existingDoc) {
      return { status: "exist", id: existingDoc._id, url: existingDoc.originViewLink, source };
    }

    const existingUpload = await UploadingDocuments.findOne({
      userId,
      hash,
      source: "drive",
      connectorId: connector._id,
    });
    if (existingUpload?.sessionUrl) {
      return { status: "progress", id: existingUpload._id, sessionUrl: existingUpload.sessionUrl, source };
    }

    const { sessionUrl, parentId: driveParentId } = await createDriveResumableUpload({
      userId,
      connectorId,
      name,
      mimeType,
      size,
      parentId,
    });
    const uploadingDoc = await UploadingDocuments.insertOne({
      userId,
      name,
      hash,
      size,
      mimeType,
      parentId: driveParentId,
      sessionUrl,
      source,
      connectorId: connector._id,
    });
    return { status: "new", id: uploadingDoc._id, sessionUrl, source };
  }

  const totalChunks = Math.ceil(size / DOCUMENT_CHUNK_SIZE);
  if (!partHashes) {
    throw AppError.badRequest("partHashes is required for uploads");
  }
  if (partHashes.length !== totalChunks) {
    throw AppError.badRequest("partHashes does not match the file size");
  }
  if (contentHashFromPartHashes(partHashes) !== hash) {
    throw AppError.badRequest("hash does not match partHashes");
  }

  const existingDoc = await findOwnDocumentByHash(userId, hash);
  if (existingDoc) {
    return {
      status: "exist",
      id: existingDoc._id,
      source,
    };
  }
  const allPartNumbers = Array.from({ length: totalChunks }, (_, i) => {
    return i + 1;
  });

  const uploadingDoc = await UploadingDocuments.findOne({ userId, hash });
  await assertStorageQuota({ user, size, excludeUploadId: uploadingDoc?._id });
  if (uploadingDoc) {
    const uploadId = uploadingDoc.uploadId!;
    const bucketKey = uploadingDoc.bucketKey!;
    const alreadyUploadedParts = await storage.getUploadedParts({ bucketKey, uploadId });
    const uploadedPartNumbers = alreadyUploadedParts?.map((p) => p.PartNumber);
    const remainingParts = Array.from(new Set(allPartNumbers).difference(new Set(uploadedPartNumbers)));
    if (remainingParts.length <= 0) {
      return { status: "completed", id: uploadingDoc._id, uploadId, source };
    }
    return {
      status: "progress",
      id: uploadingDoc._id,
      uploadedParts: alreadyUploadedParts?.map((p) => ({ partNumber: p.PartNumber, eTag: p.ETag })) || [],
      uploadId,
      source,
    };
  } else {
    const bucketKey = `documents/${userId}/${generateUUID()}.${name.split(".").pop()}`;
    const result = await storage.generateMultiPartUpload({ bucketKey, hash, mimeType });
    const uploadId = result.UploadId!;
    const newUpload = await UploadingDocuments.insertOne({
      userId,
      name,
      uploadId,
      bucketKey,
      hash,
      partHashes,
      size,
      parentId: parentId ?? userParentId,
      mimeType,
      source,
    });
    return { status: "new", id: newUpload._id, uploadId, source };
  }
};
