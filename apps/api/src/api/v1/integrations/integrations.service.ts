import type { drive_v3 } from "@googleapis/drive";
import { UnrecoverableError } from "bullmq";
import { type Credentials, gaxios } from "google-auth-library";
import mongoose, { type AnyBulkWriteOperation } from "mongoose";
import { DRIVE_FOLDER_MIME_TYPE, WEB_HOOK_EXPIRY_TIME } from "../../../config/constants.js";
import { config } from "../../../config/index.js";
import type { DocumentsModelType } from "../../../db/models/documents.model.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import GoogleDriveModel, { type GoogleDriveSchemaType } from "../../../db/models/google-drive.model.js";
import { AppError } from "../../../lib/app-error.js";
import { generateUUID, isGoogleDriveFolder, tryFn } from "../../../lib/global-functions.js";
import {
  batchGetDriveThumbnailLinks,
  getGoogleDriveAuthUrl,
  getGoogleDriveTokens,
  getUserDriveClient,
  getUserDriveOAuthClient,
} from "../../../lib/google-auth.js";
import { uploadDriveThumbnail } from "../../../lib/thumbnail/drive-thumbnail.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";
import { driveDeltaSyncQueue } from "../../../queues/drive-delta-sync.js";
import { driveFullSycQueue } from "../../../queues/drive-full-sync.js";
import { driveThumbnailQueue } from "../../../queues/drive-thumbnail.js";
import { emitDocumentsAdded, emitDocumentsDeleted, emitDocumentsUpdated } from "../../../types/socket.js";
import { serializeDocumentForClient } from "../documents/documents.serializer.js";

type GoogleDriveIntegration = InstanceType<typeof GoogleDriveModel>;
type DriveClient = ReturnType<typeof getUserDriveClient>;

const DRIVE_THUMBNAIL_BATCH_SIZE = 2;

const partitionUpsertsByInsert = (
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

export const deleteDriveIntegrationAndFiles = async (userId: string) => {
  const driveIntegration = await GoogleDriveModel.findOne({ userId });
  if (!driveIntegration) {
    throw AppError.notFound();
  }

  const driveDocs = await DocumentsModel.find({
    userId,
    integrationId: "GoogleDrive",
  })
    .select("documentId thumbnail")
    .lean();

  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    await driveIntegration.deleteOne({ session });
    await DocumentsModel.deleteMany({ userId, integrationId: "GoogleDrive" }, { session });
  });
  session.endSession();

  for (const doc of driveDocs) {
    if (doc.thumbnail?.startsWith("thumbnails/"))
      await bucketFileCleaner.add("bucketFileCleaner", { key: doc.thumbnail });
  }
  emitDocumentsDeleted(
    userId,
    driveDocs.map((doc) => doc.documentId).filter((id): id is string => !!id),
  );
  if (driveIntegration?.details?.webhook?.id) {
    const drive = createDriveClientForIntegration(driveIntegration);
    const [stopErr] = await tryFn(() =>
      drive.channels.stop({
        requestBody: {
          id: driveIntegration.details!.webhook!.id!,
          resourceId: driveIntegration.details!.webhook!.resourceId!,
        },
      }),
    );
    if (stopErr) console.error(`Failed to stop webhook channel on integration delete:`, stopErr);
  }
};

export const generateGoogleDriveAuthUrl = () => {
  return getGoogleDriveAuthUrl();
};

/**
 * Completes the Google Drive OAuth flow: exchanges the code, resolves the
 * drive root folder, persists the integration, and kicks off the full sync.
 */
export const connectGoogleDrive = async (userId: string, code?: string) => {
  if (!code) {
    throw AppError.badRequest("Invalid Code");
  }
  const tokens = await getGoogleDriveTokens(code);
  if (!tokens) {
    throw AppError.badRequest("Invalid Code");
  }
  const driveClient = getUserDriveClient({ tokens });
  const driveResponse = await driveClient.files.get({
    fileId: "root",
  });
  const driveRootFolderId = driveResponse.data.id;

  if (!driveRootFolderId) {
    throw AppError.badRequest("Drive Root folder id not found");
  }
  await GoogleDriveModel.findOneAndUpdate(
    { userId },
    {
      $set: {
        "details.accessToken": tokens.access_token!,
        "details.refreshToken": tokens.refresh_token!,
        "details.driveRootFolderId": driveRootFolderId,
        "details.expiryDate": tokens.expiry_date!,
        "details.syncActive": true,
        "details.errorMessage": null,
      },
    },
    { upsert: true },
  );
  await driveFullSycQueue.add("fullSyncQueue", { userId });
};

/** Maps a Google Drive file into a Mongo bulk insert op for the documents collection. */
const toDocumentInsertOp = (userId: string, file: drive_v3.Schema$File): AnyBulkWriteOperation<DocumentsModelType> => ({
  updateOne: {
    filter: { userId, documentId: file.id },
    update: {
      $set: {
        userId: new mongoose.Types.ObjectId(userId),
        documentId: file.id,
        name: file.name,
        fileExtension: file.fileExtension ?? null,
        trashed: file.trashed ?? null,
        starred: file.starred ?? null,
        size: Number(file.size || 0),
        originViewLink: file.webViewLink,
        mimeType: file.mimeType,
        type: isGoogleDriveFolder(file.mimeType || "") ? "folder" : "file",
        parentId: file.parents?.[0] ?? null,
        integrationId: "GoogleDrive",
        thumbnail: file.thumbnailLink ?? null,
      },
    },
    upsert: true,
  },
});

/** Resolves stored credentials plus a refresh handler that persists rotated tokens back to the integration. */
const driveCredentialsForIntegration = (integration: GoogleDriveIntegration) => {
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

/** Builds an authenticated Drive client that persists refreshed tokens back to the integration. */
const createDriveClientForIntegration = (integration: GoogleDriveIntegration): DriveClient => {
  return getUserDriveClient(driveCredentialsForIntegration(integration));
};

/**
 * Clears the stored credentials when Drive reports the auth is no longer valid,
 * so the user is prompted to reauthenticate on their next attempt.
 */
const invalidateDriveAuth = async (integration: GoogleDriveIntegration) => {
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

const enqueueThumbnailCleanup = async (userId: string, documentIds: string[]) => {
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

/** Pages through every owned Drive file and mirrors it into the documents collection. */
const mirrorDriveFiles = async (drive: DriveClient, integration: GoogleDriveIntegration) => {
  const userId = integration.userId.toString();
  let nextPageToken = "";
  do {
    const [error] = await tryFn(async () => {
      const { data } = await drive.files.list({
        pageToken: nextPageToken,
        q: "'me' in owners",
        spaces: "drive",
        fields:
          "nextPageToken, files(id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed, trashedTime)",
      });

      const operations: AnyBulkWriteOperation<DocumentsModelType>[] = [];
      const pageFileIds: (string | undefined)[] = [];
      for (const file of data.files ?? []) {
        operations.push(toDocumentInsertOp(userId, file));
        pageFileIds.push(file.id ?? undefined);
      }
      if (operations.length) {
        const result = await DocumentsModel.bulkWrite(operations, { ordered: false });
        const { added } = partitionUpsertsByInsert(pageFileIds, result);
        emitDocumentsAdded(userId, added);
      }
      nextPageToken = data?.nextPageToken || "";
    });

    if (error instanceof gaxios.GaxiosError) {
      if (error.code === "invalid_grant" || error.status === 401 || error.status === 403) {
        await invalidateDriveAuth(integration);
        throw new UnrecoverableError("Drive Token revoked/expired or doesn't have required permissions.");
      }
    }
    if (error) throw error;
  } while (nextPageToken);
};

const driveWebhookChannelId = (userId: string) => `drive-webhook-${userId}---${generateUUID()}`;
const driveWebhookAddress = (userId: string) => `${config.webhookBaseUrl}/api/v1/webhooks/google-drive/${userId}`;

/** Registers a Drive change-notification channel and stores the start page token + channel metadata. */
const registerDriveChangeWatch = async (drive: DriveClient, integration: GoogleDriveIntegration, userId: string) => {
  const res = await drive.changes.getStartPageToken();
  const pageToken = res.data.startPageToken as string;
  integration.details!.startPageToken = pageToken;

  const channelId = driveWebhookChannelId(userId);
  const webRes = await drive.changes.watch({
    pageToken,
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
};

/**
 * Runs a full Google Drive sync for a user: mirrors all owned files into the
 * documents collection, then registers a change-notification watch channel.
 * Invoked by the `driveFullSync` worker.
 */
export const runGoogleDriveFullSync = async (userId: string) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) {
    console.error("Integration details not found");
    return;
  }

  const drive = createDriveClientForIntegration(integration);
  await mirrorDriveFiles(drive, integration);

  const [watchError] = await tryFn(() => registerDriveChangeWatch(drive, integration, userId));
  if (watchError) throw watchError;

  await driveThumbnailQueue.add("driveThumbnail", { userId });
};

export const runGoogleDriveThumbnailSync = async (userId: string) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) {
    console.error("Integration details not found");
    return;
  }

  const authClient = getUserDriveOAuthClient(driveCredentialsForIntegration(integration));
  const documents = await DocumentsModel.find({
    userId,
    integrationId: "GoogleDrive",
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
    if (error instanceof gaxios.GaxiosError) {
      if (error.code === "invalid_grant" || error.status === 401) {
        await invalidateDriveAuth(integration);
        throw new UnrecoverableError("Drive Token revoked/expired or doesn't have required permissions.");
      }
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

/**
 * Processes incremental Drive changes since the last stored `startPageToken`.
 * Upserts modified files and removes trashed/deleted entries from the documents
 * collection, then advances the cursor for the next run.
 * Invoked by the `driveDeltaSync` worker.
 */
export const runGoogleDriveDeltaSync = async (userId: string) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) {
    console.error("Integration details not found");
    return;
  }

  const pageToken = integration.details?.startPageToken;
  if (!pageToken) {
    await driveFullSycQueue.add("fullSyncQueue", { userId });
    return;
  }
  const drive = createDriveClientForIntegration(integration);
  let cursor = pageToken;
  let newStartPageToken: string | undefined;

  do {
    const [error, data] = await tryFn(async () => {
      const res = await drive.changes.list({
        pageToken: cursor,
        spaces: "drive",
        fields:
          "nextPageToken, newStartPageToken, changes(removed, fileId, file(id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed, trashedTime))",
      });
      return res.data;
    });

    if (error instanceof gaxios.GaxiosError) {
      if (error.code === "invalid_grant" || error.status === 401 || error.status === 403) {
        await invalidateDriveAuth(integration);
        throw new UnrecoverableError("Drive Token revoked/expired or doesn't have required permissions.");
      }
    }
    if (error) throw error;

    const changes = data!.changes ?? [];
    const ops: AnyBulkWriteOperation<DocumentsModelType>[] = [];
    const upsertFileIds: (string | undefined)[] = [];
    const removedFileIds: string[] = [];
    for (const change of changes) {
      if (change.removed) {
        if (change.fileId) {
          removedFileIds.push(change.fileId);
          ops.push({ deleteOne: { filter: { userId, documentId: change.fileId } } });
          upsertFileIds.push(undefined);
        }
      } else if (change.file) {
        ops.push(toDocumentInsertOp(userId, change.file));
        upsertFileIds.push(change.file.id ?? undefined);
      }
    }

    await enqueueThumbnailCleanup(userId, removedFileIds);
    if (ops.length) {
      const result = await DocumentsModel.bulkWrite(ops, { ordered: false });
      const { added, updated } = partitionUpsertsByInsert(upsertFileIds, result);
      emitDocumentsAdded(userId, added);
      if (updated.length) {
        const updatedDocs = await DocumentsModel.find({ userId, documentId: { $in: updated } }).lean();
        const serialized = await Promise.all(updatedDocs.map((doc) => serializeDocumentForClient(doc)));
        emitDocumentsUpdated(userId, serialized);
      }
    }
    emitDocumentsDeleted(userId, removedFileIds);

    cursor = data!.nextPageToken || "";
    if (data!.newStartPageToken) newStartPageToken = data!.newStartPageToken;
  } while (cursor);

  if (newStartPageToken) {
    integration.details!.startPageToken = newStartPageToken;
    await integration.save();
  }

  await driveThumbnailQueue.add("driveThumbnail", { userId });
};

/**
 * Registers a new Drive watch channel using the existing startPageToken (no cursor reset),
 * saves it, then stops the old channel so there's no gap in notifications.
 */
const renewDriveWatch = async (drive: DriveClient, integration: GoogleDriveIntegration, userId: string) => {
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

/**
 * Forces an immediate delta sync and re-registers the Drive webhook for a single user,
 * stopping the old channel afterwards to avoid duplicate notifications.
 */
export const forceSyncDriveForUser = async (userId: string) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  await driveDeltaSyncQueue.add("forceDeltaSync", { userId });

  const drive = createDriveClientForIntegration(integration);
  const [err] = await tryFn(() => renewDriveWatch(drive, integration, userId));
  if (err) throw err;
};

/**
 * Renews Drive watch channels for every integration that has an active webhook.
 * New channel is registered before the old one is stopped to avoid notification gaps.
 * Invoked by the `driveWebhookRenewal` worker every 6 days.
 */
export const renewAllDriveWebhooks = async () => {
  const integrations = await GoogleDriveModel.find({
    "details.webhook.id": { $exists: true, $ne: null },
  });

  for (const integration of integrations) {
    const userId = integration.userId.toString();
    const drive = createDriveClientForIntegration(integration);
    const [err] = await tryFn(() => renewDriveWatch(drive, integration, userId));
    if (err) console.error(`Failed to renew webhook for user ${userId}:`, err);
  }
};

export const getDriveStatus = async ({ userId }: { userId: string }) => {
  const exists = await GoogleDriveModel.findOne({ userId });
  return { driveStatus: !!exists, driveFolderId: exists?.details?.driveRootFolderId ?? null };
};

export const createDriveFolder = async ({
  userId,
  name,
  parentId,
}: {
  userId: string;
  name: string;
  parentId: string;
}) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const res = await drive.files.create({
    requestBody: {
      name,
      mimeType: DRIVE_FOLDER_MIME_TYPE,
      parents: [parentId],
    },
    fields: "id, name, mimeType, parents, webViewLink",
  });
  return res.data;
};

export const createDriveResumableUpload = async ({
  userId,
  name,
  mimeType,
  size,
  parentId,
}: {
  userId: string;
  name: string;
  mimeType: string | null;
  size: number;
  parentId?: string | null;
}) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const driveRootFolderId = integration.details?.driveRootFolderId;
  if (!driveRootFolderId) throw AppError.badRequest("Google Drive is not connected");
  const targetParentId = parentId || driveRootFolderId;

  const authClient = getUserDriveOAuthClient(driveCredentialsForIntegration(integration));
  const res = await authClient.request({
    url: "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable",
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": mimeType ?? "application/octet-stream",
      "X-Upload-Content-Length": String(size),
      Origin: config.frontendBaseUrl,
    },
    data: JSON.stringify({ name, parents: [targetParentId] }),
  });

  const sessionUrl = res.headers.get("location");
  if (!sessionUrl) throw AppError.internal("Failed to create Google Drive upload session");

  return { sessionUrl, parentId: targetParentId };
};

export const createDriveDocumentFromUpload = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const { data: file } = await drive.files.get({
    fileId,
    fields: "id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed",
  });

  await DocumentsModel.bulkWrite([toDocumentInsertOp(userId, file)], { ordered: false });
  return file;
};

export const cancelDriveResumableUpload = async ({ userId, sessionUrl }: { userId: string; sessionUrl: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const authClient = getUserDriveOAuthClient(driveCredentialsForIntegration(integration));
  const [err] = await tryFn(() =>
    authClient.request({
      url: sessionUrl,
      method: "DELETE",
      headers: { "Content-Length": "0" },
    }),
  );
  if (err instanceof gaxios.GaxiosError && err.status === 499) return;
  if (err) throw err;
};

export const trashDriveFile = async ({ userId, fileId }: { userId: string; fileId: string }) => {
  const integration = await GoogleDriveModel.findOne({ userId });
  if (!integration) throw AppError.notFound("Google Drive integration not found");

  const drive = createDriveClientForIntegration(integration);
  const res = await drive.files.update({
    fileId,
    requestBody: { trashed: true },
    fields: "id, trashed",
  });
  return res.data;
};
