import type { drive_v3 } from "@googleapis/drive";
import { type Credentials, gaxios } from "google-auth-library";
import mongoose, { type AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../../../config/constants.js";
import { config } from "../../../config/index.js";
import ConnectorModel, {
  type ConnectorErrorCode,
  DRIVE_CONNECTOR_TYPE,
  findDriveConnector,
} from "../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../db/models/documents.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID, isGoogleDriveFolder, tryFn } from "../../../lib/global-functions.js";
import { getUserDriveClient } from "../../../lib/google-auth.js";
import { notifyUser } from "../../../lib/notifications/notify-user.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";
import { cancelScheduledDeletion, scheduleDeletion } from "../documents/queues/delete-trashed-document.js";

export type ConnectorDocument = InstanceType<typeof ConnectorModel>;
export type DriveClient = ReturnType<typeof getUserDriveClient>;

export const CONNECTOR_ERROR_MESSAGES: Record<ConnectorErrorCode, string> = {
  invalid_grant: "Google Drive access was revoked. Please reconnect your account.",
  token_expired: "Google Drive session expired. Please reconnect your account.",
  insufficient_permissions: "Google Drive permissions are missing. Please reconnect and grant access.",
  sync_failed: "Google Drive sync failed. Please retry the sync or reconnect your account.",
};

const RATE_LIMIT_REASONS = [
  "rateLimitExceeded",
  "userRateLimitExceeded",
  "sharingRateLimitExceeded",
  "dailyLimitExceeded",
];

export const getOwnedDriveConnector = async (userId: string, connectorId: string) => {
  if (!mongoose.Types.ObjectId.isValid(connectorId)) {
    throw AppError.notFound("Google Drive connector not found");
  }
  const connector = await findDriveConnector(userId, connectorId);
  if (!connector) throw AppError.notFound("Google Drive connector not found");
  return connector;
};

const driveErrorReason = (error: gaxios.GaxiosError) => {
  const data = error.response?.data as { error?: { errors?: { reason?: string }[] } } | undefined;
  return data?.error?.errors?.[0]?.reason ?? null;
};

export const driveAuthErrorCode = (error: unknown): ConnectorErrorCode | null => {
  if (!(error instanceof gaxios.GaxiosError)) return null;
  if (error.code === "invalid_grant") return "invalid_grant";
  if (error.status === 401) return "token_expired";
  if (error.status === 403) {
    const reason = driveErrorReason(error);
    if (reason && RATE_LIMIT_REASONS.includes(reason)) return null;
    return "insufficient_permissions";
  }
  return null;
};

export const partitionUpsertsByInsert = (
  fileIdByIndex: (string | undefined)[],
  result: Awaited<ReturnType<typeof DocumentsModel.bulkWrite>>,
) => {
  const insertedIndices = new Set(Object.keys(result.upsertedIds ?? {}));
  const added: string[] = [];
  const updated: string[] = [];
  fileIdByIndex.forEach((fileId, index) => {
    if (!fileId) return;
    if (insertedIndices.has(String(index))) added.push(fileId);
    else updated.push(fileId);
  });
  return { added, updated };
};

export const driveTrashedAt = (file: drive_v3.Schema$File) => {
  if (!file.trashed) return null;
  return file.trashedTime ? new Date(file.trashedTime) : new Date();
};

export const DRIVE_FILE_FIELDS =
  "id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, md5Checksum, version, starred, trashed, trashedTime, videoMediaMetadata(durationMillis)";

const DRIVE_EXPORT_FORMATS: Record<string, { mimeType: string; extension: string }> = {
  "application/vnd.google-apps.document": {
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
  },
  "application/vnd.google-apps.spreadsheet": {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    extension: "xlsx",
  },
  "application/vnd.google-apps.presentation": { mimeType: "application/pdf", extension: "pdf" },
  "application/vnd.google-apps.drawing": { mimeType: "image/png", extension: "png" },
};

export const driveExportFormat = (driveMimeType?: string | null) =>
  driveMimeType ? (DRIVE_EXPORT_FORMATS[driveMimeType] ?? null) : null;

export const driveRevision = (file: drive_v3.Schema$File) => {
  if (isGoogleDriveFolder(file.mimeType || "")) return null;
  if (file.md5Checksum) return file.md5Checksum;
  return driveExportFormat(file.mimeType) && file.version ? `v${file.version}` : null;
};

export const toDocumentInsertOp = (
  connector: ConnectorDocument,
  file: drive_v3.Schema$File,
): AnyBulkWriteOperation<DocumentsModelType> => {
  const userId = connector.userId.toString();
  const durationMillis = file.videoMediaMetadata?.durationMillis;
  const exportFormat = driveExportFormat(file.mimeType);
  return {
    updateOne: {
      filter: { userId, documentId: file.id },
      update: {
        $set: {
          userId: new mongoose.Types.ObjectId(userId),
          documentId: file.id,
          name: file.name,
          fileExtension: exportFormat?.extension ?? file.fileExtension ?? null,
          trashed: file.trashed ?? null,
          trashedAt: driveTrashedAt(file),
          starred: file.starred ?? null,
          ...(file.size != null ? { size: Number(file.size) } : {}),
          originViewLink: file.webViewLink,
          mimeType: exportFormat?.mimeType ?? file.mimeType,
          "meta.revision": driveRevision(file),
          ...(exportFormat ? { "meta.driveMimeType": file.mimeType } : {}),
          type: isGoogleDriveFolder(file.mimeType || "") ? "folder" : "file",
          parentId: file.parents?.[0] ?? null,
          source: DRIVE_CONNECTOR_TYPE,
          connectorId: connector._id,
          thumbnail: file.thumbnailLink ?? null,
          ...(durationMillis != null ? { "meta.duration": Number(durationMillis) / 1000 } : {}),
          ...(file.md5Checksum ? { "meta.md5": file.md5Checksum } : {}),
        },
      },
      upsert: true,
    },
  };
};

export const driveCredentialsForConnector = (connector: ConnectorDocument) => {
  return {
    tokens: {
      access_token: connector.accessToken,
      refresh_token: connector.refreshToken,
      expiry_date: connector.expiryDate,
    },
    onTokensRefresh: async (newTokens: Credentials) => {
      await ConnectorModel.findByIdAndUpdate(connector.id, {
        $set: {
          accessToken: newTokens.access_token,
          refreshToken: newTokens.refresh_token,
          expiryDate: newTokens.expiry_date,
        },
      });
    },
  };
};

export const createDriveClientForConnector = (connector: ConnectorDocument): DriveClient => {
  return getUserDriveClient(driveCredentialsForConnector(connector));
};

export const invalidateDriveAuth = async (connector: ConnectorDocument, errorCode: ConnectorErrorCode) => {
  // Returns the pre-update document, so we only notify on the transition into the error state.
  const previous = await ConnectorModel.findByIdAndUpdate(connector.id, {
    $set: {
      accessToken: null,
      refreshToken: null,
      expiryDate: null,
      status: "error",
      errorCode,
      errorMessage: CONNECTOR_ERROR_MESSAGES[errorCode],
    },
  }).lean();
  if (!previous || previous.status === "error") return;

  const { name: connectorName, accountEmail } = previous;
  await notifyUser({
    userId: previous.userId.toString(),
    event: "driveDisconnected",
    email: ({ name, email }) => ({
      name: "driveDisconnected",
      to: email,
      props: { name, connectorName, accountEmail, reason: CONNECTOR_ERROR_MESSAGES[errorCode] },
    }),
    inApp: {
      title: "Google Drive disconnected",
      message: `${connectorName} (${accountEmail}) needs to be reconnected to keep syncing.`,
      tone: "error",
    },
  });
};

export const markConnectorActive = async (connectorId: string) => {
  await ConnectorModel.updateOne(
    { _id: connectorId },
    { $set: { status: "active", errorCode: null, errorMessage: null, lastSyncedAt: new Date() } },
  );
};

export const markConnectorSyncFailed = async (connectorId: string) => {
  const previous = await ConnectorModel.findOneAndUpdate(
    { _id: connectorId, status: { $ne: "error" } },
    { $set: { status: "warning", errorCode: "sync_failed", errorMessage: CONNECTOR_ERROR_MESSAGES.sync_failed } },
  ).lean();
  if (!previous || previous.status === "warning") return;

  const { name: connectorName, accountEmail } = previous;
  await notifyUser({
    userId: previous.userId.toString(),
    event: "driveSyncFailed",
    email: ({ name, email }) => ({
      name: "driveSyncFailed",
      to: email,
      props: { name, connectorName, accountEmail },
    }),
    inApp: {
      title: "Google Drive sync failed",
      message: `Syncing ${connectorName} ran into a problem. We'll keep retrying automatically.`,
      tone: "warning",
    },
  });
};

export const driveFileNotificationKey = (documentId: string) => `drive-file:${documentId}`;

export const enqueueThumbnailCleanup = async (userId: string, documentIds: string[]) => {
  if (!documentIds.length) return;
  const docs = await DocumentsModel.find({
    userId,
    documentId: { $in: documentIds },
    thumbnail: { $regex: "^thumbnails/" },
  })
    .select("thumbnail")
    .lean();
  for (const doc of docs) {
    if (doc.thumbnail) await bucketFileCleaner.add("bucketFileCleaner", { key: doc.thumbnail });
  }
};

export const syncTrashedDocumentSchedules = async (userId: string, files: drive_v3.Schema$File[]) => {
  const syncedFiles = files.filter((file): file is drive_v3.Schema$File & { id: string } => !!file.id);
  if (!syncedFiles.length) return;

  const trashedDocs = await DocumentsModel.find({
    userId,
    documentId: { $in: syncedFiles.map((file) => file.id) },
    trashed: true,
  })
    .select("documentId")
    .lean();
  const alreadyTrashed = new Set(trashedDocs.map((doc) => doc.documentId));

  for (const file of syncedFiles) {
    const documentId = file.id;
    if (file.trashed && !alreadyTrashed.has(documentId)) {
      await scheduleDeletion({ userId, documentId }, driveTrashedAt(file));
    } else if (!file.trashed && alreadyTrashed.has(documentId)) {
      await cancelScheduledDeletion({ userId, documentId });
    }
  }
};

export const cancelDeletionSchedules = async (userId: string, documentIds: string[]) => {
  for (const documentId of documentIds) {
    await cancelScheduledDeletion({ userId, documentId });
  }
};

export const driveWebhookChannelId = (connectorId: string) => `drive-webhook-${connectorId}---${generateUUID()}`;
export const driveWebhookAddress = (connectorId: string) =>
  `${config.webhookBaseUrl}/api/v1/webhooks/google-drive/${connectorId}`;

export const renewDriveWatch = async (drive: DriveClient, connector: ConnectorDocument) => {
  const oldWebhook = connector.webhook;
  const connectorId = connector.id as string;

  const channelId = driveWebhookChannelId(connectorId);
  const webRes = await drive.changes.watch({
    pageToken: connector.startPageToken!,
    requestBody: {
      id: channelId,
      address: driveWebhookAddress(connectorId),
      type: "web_hook",
      expiration: (Date.now() + WEB_HOOK_EXPIRY_TIME).toString(),
    },
  });

  connector.webhook = {
    id: webRes.data.id ?? null,
    resourceId: webRes.data.resourceId ?? null,
    expiration: webRes.data.expiration ? Number(webRes.data.expiration) : null,
  };
  await connector.save();

  if (oldWebhook?.id && oldWebhook?.resourceId) {
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({ requestBody: { id: oldWebhook.id!, resourceId: oldWebhook.resourceId! } }),
    );
    if (stopErr) console.error(`Failed to stop old watch channel ${oldWebhook.id}:`, stopErr);
  }
};
