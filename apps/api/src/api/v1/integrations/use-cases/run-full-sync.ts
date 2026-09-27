import { UnrecoverableError } from "bullmq";
import type { AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../../../../config/constants.js";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { emitDocumentsAdded } from "../../../../types/socket.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  type ConnectorDocument,
  createDriveClientForConnector,
  type DriveClient,
  driveAuthErrorCode,
  driveWebhookAddress,
  driveWebhookChannelId,
  invalidateDriveAuth,
  markConnectorActive,
  partitionUpsertsByInsert,
  syncTrashedDocumentSchedules,
  toDocumentInsertOp,
} from "../drive.shared.js";
import { driveThumbnailQueue } from "../queues/drive-thumbnail.js";

const mirrorDriveFiles = async (drive: DriveClient, connector: ConnectorDocument) => {
  const userId = connector.userId.toString();
  let nextPageToken = "";
  do {
    const [error] = await tryFn(async () => {
      const { data } = await drive.files.list({
        pageToken: nextPageToken,
        q: "'me' in owners",
        spaces: "drive",
        fields:
          "nextPageToken, files(id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, md5Checksum, starred, trashed, trashedTime, videoMediaMetadata(durationMillis))",
      });

      const operations: AnyBulkWriteOperation<DocumentsModelType>[] = [];
      const pageFileIds: (string | undefined)[] = [];
      for (const file of data.files ?? []) {
        operations.push(toDocumentInsertOp(connector, file));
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

    const authErrorCode = driveAuthErrorCode(error);
    if (authErrorCode) {
      await invalidateDriveAuth(connector, authErrorCode);
      throw new UnrecoverableError(CONNECTOR_ERROR_MESSAGES[authErrorCode]);
    }
    if (error) throw error;
  } while (nextPageToken);
};

const registerDriveChangeWatch = async (drive: DriveClient, connector: ConnectorDocument) => {
  const connectorId = connector.id as string;
  const res = await drive.changes.getStartPageToken();
  const pageToken = res.data.startPageToken as string;
  connector.startPageToken = pageToken;

  const channelId = driveWebhookChannelId(connectorId);
  const webRes = await drive.changes.watch({
    pageToken,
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
};

export const runGoogleDriveFullSync = async (connectorId: string) => {
  const connector = await ConnectorModel.findById(connectorId);
  if (!connector) {
    console.error(`Drive connector ${connectorId} not found`);
    return;
  }

  const drive = createDriveClientForConnector(connector);
  await mirrorDriveFiles(drive, connector);

  const [watchError] = await tryFn(() => registerDriveChangeWatch(drive, connector));
  if (watchError) throw watchError;

  await markConnectorActive(connectorId);
  await driveThumbnailQueue.add("driveThumbnail", { connectorId });
};
