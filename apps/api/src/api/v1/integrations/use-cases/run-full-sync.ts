import { UnrecoverableError } from "bullmq";
import type { AnyBulkWriteOperation } from "mongoose";
import { WEB_HOOK_EXPIRY_TIME } from "../../../../config/constants.js";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import { emitDocumentsAdded, emitDriveSyncUpdated } from "../../../../types/socket.js";
import { recordSystemActivity } from "../../activity/activity.shared.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  type ConnectorDocument,
  createDriveClientForConnector,
  DRIVE_FILE_FIELDS,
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
import { enqueuePendingDriveMirrors } from "../queues/drive-mirror.js";
import { driveThumbnailQueue } from "../queues/drive-thumbnail.js";

export const listDriveFilesIntoVault = async (drive: DriveClient, connector: ConnectorDocument) => {
  const userId = connector.userId.toString();
  let nextPageToken = "";
  let added = 0;
  do {
    const [error] = await tryFn(async () => {
      const { data } = await drive.files.list({
        pageToken: nextPageToken,
        q: "'me' in owners",
        spaces: "drive",
        fields: `nextPageToken, files(${DRIVE_FILE_FIELDS})`,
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
        const { added: pageAdded } = partitionUpsertsByInsert(pageFileIds, result);
        emitDocumentsAdded(userId, pageAdded);
        added += pageAdded.length;
        await enqueuePendingDriveMirrors(
          connector.id as string,
          userId,
          (data.files ?? []).flatMap((file) => (file.id ? [file.id] : [])),
        );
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
  return added;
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
    logger.warn({ connectorId }, "Drive connector not found");
    return;
  }

  const drive = createDriveClientForConnector(connector);
  const added = await listDriveFilesIntoVault(drive, connector);

  const [watchError] = await tryFn(() => registerDriveChangeWatch(drive, connector));
  if (watchError) throw watchError;

  await markConnectorActive(connectorId);
  await driveThumbnailQueue.add("driveThumbnail", { connectorId });
  const userId = connector.userId.toString();
  emitDriveSyncUpdated(userId, connectorId);
  await recordSystemActivity(userId, {
    action: "integration.drive_sync_completed",
    target: {
      id: connectorId,
      name: connector.name || connector.accountEmail,
      type: "connector",
      source: "GoogleDrive",
    },
    metadata: { added, updated: 0, removed: 0 },
  });
};
