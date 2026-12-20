import { PassThrough, type Readable } from "node:stream";
import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { createContentHasher } from "../../../../lib/content-hash.js";
import { generateUUID, tryFn } from "../../../../lib/global-functions.js";
import { notifyUser } from "../../../../lib/notifications/notify-user.js";
import * as storage from "../../../../lib/storage.js";
import { emitDocumentsUpdated, emitDriveSyncUpdated } from "../../../../types/socket.js";
import { serializeDocumentForClient } from "../../documents/documents.serializer.js";
import {
  findOwnDocumentByHash,
  initialFileStatus,
  releaseFileReferences,
  syncFileCounts,
} from "../../documents/files.shared.js";
import { computeChecksumQueue } from "../../documents/queues/compute-checksum.js";
import { generateThumbnailQueue } from "../../documents/queues/generate-thumbnail.js";
import { settleInboxNotification } from "../../notifications/notifications.shared.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  createDriveClientForConnector,
  type DriveClient,
  driveExportFormat,
  driveFileNotificationKey,
  invalidateDriveAuth,
} from "../drive.shared.js";
import type { DriveMirrorJob } from "../queues/drive-mirror.js";

const uploadHashed = async (source: Readable, bucketKey: string, contentType: string | undefined) => {
  const hasher = createContentHasher();
  const body = new PassThrough();
  let size = 0;
  body.on("data", (chunk: Buffer) => {
    hasher.update(chunk);
    size += chunk.length;
  });
  let sourceError: unknown = null;
  source.on("error", (error) => {
    sourceError = error;
    body.destroy(error);
  });
  source.pipe(body);
  await storage.uploadFileWithStream(bucketKey, body, contentType);
  if (sourceError) throw sourceError;
  return { hash: hasher.digest(), size };
};

const resolveStoredFile = async ({
  userId,
  bucketKey,
  hash,
  size,
  mimeType,
}: {
  userId: string;
  bucketKey: string;
  hash: string;
  size: number;
  mimeType: string | null;
}) => {
  const existing = await findOwnDocumentByHash(userId, hash);
  const existingFile = existing?.fileId ? await FileModel.findById(existing.fileId).lean() : null;
  if (existingFile) {
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    return { file: existingFile, reused: true };
  }
  const file = await FileModel.insertOne({
    hash,
    size,
    mimeType,
    bucketKey,
    status: initialFileStatus(mimeType),
    refCount: 0,
    userCount: 0,
  });
  return { file, reused: false };
};

const openDriveContent = (drive: DriveClient, documentId: string, driveMimeType: unknown) => {
  const exportFormat = driveExportFormat(typeof driveMimeType === "string" ? driveMimeType : null);
  return exportFormat
    ? drive.files.export({ fileId: documentId, mimeType: exportFormat.mimeType }, { responseType: "stream" })
    : drive.files.get({ fileId: documentId, alt: "media" }, { responseType: "stream" });
};

const broadcastDocument = async (userId: string, connectorId: string, documentId: string) => {
  const updated = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (updated) emitDocumentsUpdated(userId, [await serializeDocumentForClient(updated)]);
  emitDriveSyncUpdated(userId, connectorId);
};

export const mirrorDriveFile = async ({ connectorId, userId, documentId, revision }: DriveMirrorJob) => {
  const doc = await DocumentsModel.findOne({ userId, documentId, connectorId }).lean();
  const meta = (doc?.meta ?? {}) as Record<string, unknown>;
  if (!doc || doc.trashed || meta.revision !== revision || meta.mirroredRevision === revision) return;

  const connector = await ConnectorModel.findById(connectorId);
  if (!connector) return;

  const drive = createDriveClientForConnector(connector);
  const [downloadError, response] = await tryFn(() => openDriveContent(drive, documentId, meta.driveMimeType));
  if (downloadError instanceof gaxios.GaxiosError) {
    if (downloadError.code === "invalid_grant" || downloadError.status === 401) {
      const code = downloadError.code === "invalid_grant" ? "invalid_grant" : "token_expired";
      await invalidateDriveAuth(connector, code);
      throw new UnrecoverableError(CONNECTOR_ERROR_MESSAGES[code]);
    }
    if (downloadError.status === 404 || downloadError.status === 410) return;
    if (downloadError.status === 403) {
      throw new UnrecoverableError("Google Drive doesn't allow this file to be downloaded or exported");
    }
  }
  if (downloadError || !response) throw downloadError;

  const extension = doc.fileExtension ? `.${doc.fileExtension}` : "";
  const bucketKey = `documents/${userId}/${generateUUID()}${extension}`;
  const mimeType = doc.mimeType || null;
  const [uploadError, uploaded] = await tryFn(() =>
    uploadHashed(response.data as Readable, bucketKey, mimeType ?? undefined),
  );
  if (uploadError || !uploaded) {
    await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    throw uploadError;
  }

  const { file, reused } = await resolveStoredFile({ userId, bucketKey, mimeType, ...uploaded });
  const previous = await DocumentsModel.findOneAndUpdate(
    { userId, documentId, connectorId, "meta.revision": revision },
    { $set: { fileId: file._id, size: uploaded.size, "meta.mirroredRevision": revision } },
  ).lean();
  if (!previous) {
    if (!reused) {
      await FileModel.deleteOne({ _id: file._id });
      await storage.deleteFileFromBucket(bucketKey).catch(() => {});
    }
    return;
  }

  await syncFileCounts(file._id);
  if (previous.fileId && !previous.fileId.equals(file._id)) await releaseFileReferences([previous.fileId]);
  if (!reused) {
    await generateThumbnailQueue.add("generateThumbnail", { fileId: file._id.toString() });
    await computeChecksumQueue.add("computeChecksum", { fileId: file._id.toString() });
  }
  await broadcastDocument(userId, connectorId, documentId);
  await settleInboxNotification(userId, driveFileNotificationKey(documentId), "driveSyncFailed", {
    title: "Synced from Google Drive",
    message: `${doc.name || "Your file"} is now available in CloudVault.`,
    tone: "success",
    documentId,
    fileName: doc.name ?? null,
    mimeType: doc.mimeType ?? null,
    status: "ready",
  });
};

export const markDriveMirrorFailed = async ({ connectorId, userId, documentId, revision }: DriveMirrorJob) => {
  await DocumentsModel.updateOne(
    { userId, documentId, connectorId, "meta.revision": revision },
    { $set: { "meta.failedRevision": revision } },
  );
  await broadcastDocument(userId, connectorId, documentId);
  const doc = await DocumentsModel.findOne({ userId, documentId }).select("name mimeType").lean();
  if (!doc) return;
  const fileName = doc.name || "A Google Drive file";
  await notifyUser({
    userId,
    event: "driveSyncFailed",
    inApp: {
      title: "Couldn't sync from Google Drive",
      message: `${fileName} couldn't be copied into CloudVault. Retry to try again.`,
      tone: "error",
      key: driveFileNotificationKey(documentId),
      documentId,
      fileName,
      mimeType: doc.mimeType ?? null,
      status: "failed",
      action: "retryProcessing",
    },
  });
};
