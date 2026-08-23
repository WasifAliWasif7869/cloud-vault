import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import type { AnyBulkWriteOperation } from "mongoose";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { batchGetDriveThumbnailLinks, getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { uploadDriveThumbnail } from "../../../../lib/thumbnail/drive-thumbnail.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  driveAuthErrorCode,
  driveCredentialsForConnector,
  invalidateDriveAuth,
} from "../drive.shared.js";

const DRIVE_THUMBNAIL_BATCH_SIZE = 2;

export const runGoogleDriveThumbnailSync = async (connectorId: string) => {
  const connector = await ConnectorModel.findById(connectorId);
  if (!connector) {
    console.error(`Drive connector ${connectorId} not found`);
    return;
  }
  const userId = connector.userId.toString();

  const authClient = getUserDriveOAuthClient(driveCredentialsForConnector(connector));
  const documents = await DocumentsModel.find({
    userId,
    connectorId: connector._id,
    type: "file",
    thumbnail: { $regex: "^http" },
  })
    .select("documentId thumbnail")
    .lean();

  const downloadThumbnail = async (url: string) => {
    const response = await authClient.request<ArrayBuffer>({ url, responseType: "arraybuffer" });
    return Buffer.from(response.data);
  };

  const rethrowIfFatal = async (error: unknown) => {
    const authErrorCode = driveAuthErrorCode(error);
    if (authErrorCode) {
      await invalidateDriveAuth(connector, authErrorCode);
      throw new UnrecoverableError(CONNECTOR_ERROR_MESSAGES[authErrorCode]);
    }
    if (error instanceof gaxios.GaxiosError) {
      if (error.status === 429 || (error.status ?? 0) >= 500) throw error;
    }
  };

  const bulkOps: AnyBulkWriteOperation<DocumentsModelType>[] = [];
  const saveThumbnail = async (documentId: string, buffer: Buffer) => {
    const [uploadError, thumbnailKey] = await tryFn(() => uploadDriveThumbnail(userId, documentId, buffer));
    if (uploadError) {
      console.error(`Failed to upload Drive thumbnail for document ${documentId}:`, uploadError);
      return;
    }
    bulkOps.push({
      updateOne: { filter: { userId, documentId }, update: { $set: { thumbnail: thumbnailKey } } },
    });
  };

  const staleFileIds: string[] = [];
  for (const document of documents) {
    if (!document.documentId || !document.thumbnail) continue;
    const [error, buffer] = await tryFn(() => downloadThumbnail(document.thumbnail!));
    if (error) {
      await rethrowIfFatal(error);
      staleFileIds.push(document.documentId);
      continue;
    }
    if (buffer) await saveThumbnail(document.documentId, buffer);
  }

  for (let i = 0; i < staleFileIds.length; i += DRIVE_THUMBNAIL_BATCH_SIZE) {
    const chunk = staleFileIds.slice(i, i + DRIVE_THUMBNAIL_BATCH_SIZE);
    const [batchError, freshLinks] = await tryFn(() => batchGetDriveThumbnailLinks(authClient, chunk));
    if (batchError) {
      await rethrowIfFatal(batchError);
      console.error(`Failed to batch-fetch Drive thumbnail links for ${chunk.join(", ")}:`, batchError);
      continue;
    }
    for (const documentId of chunk) {
      const link = freshLinks?.get(documentId);
      if (!link) continue;
      const [error, buffer] = await tryFn(() => downloadThumbnail(link));
      if (error) {
        await rethrowIfFatal(error);
        console.error(`Failed to download refreshed Drive thumbnail for document ${documentId}:`, error);
        continue;
      }
      if (buffer) await saveThumbnail(documentId, buffer);
    }
  }

  if (bulkOps.length) await DocumentsModel.bulkWrite(bulkOps, { ordered: false });
};
