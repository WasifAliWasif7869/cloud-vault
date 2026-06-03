import { UnrecoverableError, Worker } from "bullmq";
import { gaxios } from "google-auth-library";
import mongoose, { type AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../config/constants.js";
import { config } from "../config/index.js";
import type { DocumentsModelType } from "../db/models/documents.model.js";
import DocumentsModel from "../db/models/documents.model.js";
import { GoogleDriveModel, type GoogleDriveSchemaType } from "../db/models/integrations.model.js";
import { generateUUID, isGoogleDriveFolder, tryFn } from "../lib/global-functions.js";
import { getUserDriveClient } from "../lib/google-auth.js";

const driveFullSycWorker = new Worker<{ userId: string }>(
  "driveFullSync",
  async (job) => {
    const userId = job.data.userId;
    const IntegrationDetails = await GoogleDriveModel.findOne({
      userId,
      integrationId: "GoogleDrive",
    });
    if (!IntegrationDetails) {
      console.error("Integration details not found");
      return;
    }
    const details = IntegrationDetails.details!;
    const tokens = {
      access_token: details.accessToken,
      refresh_token: details.refreshToken,
      expiry_date: details.expiryDate,
    };
    const drive = getUserDriveClient({
      tokens,
      onTokensRefresh: async (newTokens) => {
        await GoogleDriveModel.findByIdAndUpdate(IntegrationDetails.id, {
          $set: {
            "details.accessToken": newTokens.access_token,
            "details.refreshToken": newTokens.refresh_token,
            "details.expiryDate": newTokens.expiry_date,
          },
        });
      },
    });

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

        const transformedFiles =
          data.files?.map((file): AnyBulkWriteOperation<DocumentsModelType> => {
            return {
              insertOne: {
                document: {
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
                  source: "GoogleDrive",
                  thumbnail: file.thumbnailLink ?? null,
                },
              },
            };
          }) || [];

        await DocumentsModel.bulkWrite(transformedFiles);
        nextPageToken = data?.nextPageToken || "";
      });
      if (error instanceof gaxios.GaxiosError) {
        if (error.code === "invalid_grant" || error.status === 401 || error.status === 403) {
          const defaultDetails: GoogleDriveSchemaType["details"] = {
            accessToken: null,
            driveRootFolderId: details.driveRootFolderId,
            expiryDate: null,
            refreshToken: null,
            startPageToken: details.startPageToken ?? null,
            syncActive: false,
            errorMessage: "Auth is Invalid. Please reauthenticate",
          };
          await GoogleDriveModel.findByIdAndUpdate(IntegrationDetails.id, {
            $set: { details: defaultDetails },
          });
          throw new UnrecoverableError("Drive Token revoked/expired or doesn't have required permissions.");
        }
        console.log(error.status, error.response?.status);
      }
      if (error) throw error;
    } while (nextPageToken);

    const [pageTokenError] = await tryFn(async () => {
      const res = await drive.changes.getStartPageToken();
      const pageToken = res.data.startPageToken as string;
      details.startPageToken = pageToken;
      await IntegrationDetails.save();
      const channelId = `drive-webhook-${userId}---${generateUUID()}`;
      const webRes = await drive.changes.watch({
        pageToken,
        requestBody: {
          id: channelId,
          address: `https://71crn69p-4000.inc1.devtunnels.ms/api/v1/webhooks/google-drive?${userId}`,
          type: "web_hook",
          expiration: (Date.now() + WEB_HOOK_EXPIRY_TIME).toString(),
        },
      });
      console.log(webRes.data);
    });
    if (pageTokenError) throw pageTokenError;
  },
  {
    connection: { host: config.redisHost, port: config.redisPort },
    settings: {
      backoffStrategy: (attemptsMade, _job, error) => {
        console.log(attemptsMade, error);
        return 10;
      },
    },
  },
);

driveFullSycWorker.on("completed", () => {
  console.info("Full Sync Successful");
});

driveFullSycWorker.on("failed", (_job, error) => {
  console.error(error);
});
