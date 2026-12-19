import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { batchGetDriveThumbnailLinks, getUserDriveOAuthClient } from "../../../../lib/google-auth.js";
import { logger } from "../../../../lib/logger.js";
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
    logger.warn({ connectorId }, "Drive connector not found");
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

  const saveThumbnail = async (documentId: string, buffer: Buffer) => {
    const [uploadError] = await tryFn(() => uploadDriveThumbnail(userId, documentId, buffer));
    if (uploadError) logger.error({ err: uploadError, documentId }, "Failed to upload Drive thumbnail");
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
      logger.error({ err: batchError, documentIds: chunk }, "Failed to batch-fetch Drive thumbnail links");
      continue;
    }
    for (const documentId of chunk) {
      const link = freshLinks?.get(documentId);
      if (!link) continue;
      const [error, buffer] = await tryFn(() => downloadThumbnail(link));
      if (error) {
        await rethrowIfFatal(error);
        logger.error({ err: error, documentId }, "Failed to download refreshed Drive thumbnail");
        continue;
      }
      if (buffer) await saveThumbnail(documentId, buffer);
    }
  }
};
