import type { drive_v3 } from "@googleapis/drive";
import type { Credentials } from "google-auth-library";
import mongoose, { type AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../../../config/constants.js";
import { config } from "../../../config/index.js";
import DocumentsModel, { type DocumentsModelType } from "../../../db/models/documents.model.js";
import GoogleDriveModel, { type GoogleDriveSchemaType } from "../../../db/models/google-drive.model.js";
import { generateUUID, isGoogleDriveFolder, tryFn } from "../../../lib/global-functions.js";
import { getUserDriveClient } from "../../../lib/google-auth.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";
import { cancelScheduledDeletion, scheduleDeletion } from "../documents/queues/delete-trashed-document.js";

export type GoogleDriveIntegration = InstanceType<typeof GoogleDriveModel>;
export type DriveClient = ReturnType<typeof getUserDriveClient>;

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

export const toDocumentInsertOp = (
  userId: string,
  file: drive_v3.Schema$File,
): AnyBulkWriteOperation<DocumentsModelType> => {
  const durationMillis = file.videoMediaMetadata?.durationMillis;
  return {
    updateOne: {
      filter: { userId, documentId: file.id },
      update: {
        $set: {
          userId: new mongoose.Types.ObjectId(userId),
          documentId: file.id,
          name: file.name,
          fileExtension: file.fileExtension ?? null,
          trashed: file.trashed ?? null,
          trashedAt: driveTrashedAt(file),
          starred: file.starred ?? null,
          size: Number(file.size || 0),
          originViewLink: file.webViewLink,
          mimeType: file.mimeType,
          type: isGoogleDriveFolder(file.mimeType || "") ? "folder" : "file",
          parentId: file.parents?.[0] ?? null,
          integrationId: "GoogleDrive",
          thumbnail: file.thumbnailLink ?? null,
          ...(durationMillis != null ? { "meta.duration": Number(durationMillis) / 1000 } : {}),
        },
      },
      upsert: true,
    },
  };
};

export const driveCredentialsForIntegration = (integration: GoogleDriveIntegration) => {
  const details = integration.details!;
  return {
    tokens: {
      access_token: details.accessToken,
      refresh_token: details.refreshToken,
      expiry_date: details.expiryDate,
    },
    onTokensRefresh: async (newTokens: Credentials) => {
      await GoogleDriveModel.findByIdAndUpdate(integration.id, {
        $set: {
          "details.accessToken": newTokens.access_token,
          "details.refreshToken": newTokens.refresh_token,
          "details.expiryDate": newTokens.expiry_date,
        },
      });
    },
  };
};

export const createDriveClientForIntegration = (integration: GoogleDriveIntegration): DriveClient => {
  return getUserDriveClient(driveCredentialsForIntegration(integration));
};

export const invalidateDriveAuth = async (integration: GoogleDriveIntegration) => {
  const details = integration.details!;
  const revokedDetails: GoogleDriveSchemaType["details"] = {
    accessToken: null,
    driveRootFolderId: details.driveRootFolderId,
    expiryDate: null,
    refreshToken: null,
    startPageToken: details.startPageToken ?? null,
    syncActive: false,
    errorMessage: "Auth is Invalid. Please reauthenticate",
  };
  await GoogleDriveModel.findByIdAndUpdate(integration.id, { $set: { details: revokedDetails } });
};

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

export const driveWebhookChannelId = (userId: string) => `drive-webhook-${userId}---${generateUUID()}`;
export const driveWebhookAddress = (userId: string) =>
  `${config.webhookBaseUrl}/api/v1/webhooks/google-drive/${userId}`;

export const renewDriveWatch = async (drive: DriveClient, integration: GoogleDriveIntegration, userId: string) => {
  const oldWebhook = integration.details?.webhook;

  const channelId = driveWebhookChannelId(userId);
  const webRes = await drive.changes.watch({
    pageToken: integration.details!.startPageToken!,
    requestBody: {
      id: channelId,
      address: driveWebhookAddress(userId),
      type: "web_hook",
      expiration: (Date.now() + WEB_HOOK_EXPIRY_TIME).toString(),
    },
  });

  integration.details!.webhook = {
    id: webRes.data.id ?? null,
    resourceId: webRes.data.resourceId ?? null,
    expiration: webRes.data.expiration ? Number(webRes.data.expiration) : null,
  };
  await integration.save();

  if (oldWebhook?.id && oldWebhook?.resourceId) {
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({ requestBody: { id: oldWebhook.id!, resourceId: oldWebhook.resourceId! } }),
    );
    if (stopErr) console.error(`Failed to stop old watch channel ${oldWebhook.id}:`, stopErr);
  }
};
