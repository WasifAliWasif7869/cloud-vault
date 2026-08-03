import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import type { AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../../../../config/constants.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import GoogleDriveModel from "../../../../db/models/google-drive.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { emitDocumentsAdded } from "../../../../types/socket.js";
import {
  createDriveClientForIntegration,
  type DriveClient,
  driveWebhookAddress,
  driveWebhookChannelId,
  type GoogleDriveIntegration,
  invalidateDriveAuth,
  partitionUpsertsByInsert,
  syncTrashedDocumentSchedules,
  toDocumentInsertOp,
} from "../drive.shared.js";
import { driveThumbnailQueue } from "../queues/drive-thumbnail.js";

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
          "nextPageToken, files(id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, starred, trashed, trashedTime, videoMediaMetadata(durationMillis))",
      });

      const operations: AnyBulkWriteOperation<DocumentsModelType>[] = [];
      const pageFileIds: (string | undefined)[] = [];
      for (const file of data.files ?? []) {
        operations.push(toDocumentInsertOp(userId, file));
        pageFileIds.push(file.id ?? undefined);
      }
      await syncTrashedDocumentSchedules(userId, data.files ?? []);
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
