import type { drive_v3 } from "@googleapis/drive";
import { UnrecoverableError } from "bullmq";
import type { AnyBulkWriteOperation } from "mongoose";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { emitDocumentsAdded, emitDocumentsDeleted, emitDocumentsUpdated } from "../../../../types/socket.js";
import { serializeDocumentForClient } from "../../documents/documents.serializer.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  cancelDeletionSchedules,
  createDriveClientForConnector,
  driveAuthErrorCode,
  enqueueThumbnailCleanup,
  invalidateDriveAuth,
  markConnectorActive,
  partitionUpsertsByInsert,
  syncTrashedDocumentSchedules,
  toDocumentInsertOp,
} from "../drive.shared.js";
import { driveFullSycQueue } from "../queues/drive-full-sync.js";
import { driveThumbnailQueue } from "../queues/drive-thumbnail.js";

export const runGoogleDriveDeltaSync = async (connectorId: string) => {
  const connector = await ConnectorModel.findById(connectorId);
  if (!connector) {
    console.error(`Drive connector ${connectorId} not found`);
    return;
  }
  const userId = connector.userId.toString();

  const pageToken = connector.startPageToken;
  if (!pageToken) {
    await driveFullSycQueue.add("fullSyncQueue", { connectorId });
    return;
  }
  const drive = createDriveClientForConnector(connector);
  let cursor = pageToken;
  let newStartPageToken: string | undefined;

  do {
    const [error, data] = await tryFn(async () => {
      const res = await drive.changes.list({
        pageToken: cursor,
        spaces: "drive",
        fields:
          "nextPageToken, newStartPageToken, changes(removed, fileId, file(id, name, fileExtension, mimeType, parents, thumbnailLink, webViewLink, size, md5Checksum, starred, trashed, trashedTime, videoMediaMetadata(durationMillis)))",
      });
      return res.data;
    });

    const authErrorCode = driveAuthErrorCode(error);
    if (authErrorCode) {
      await invalidateDriveAuth(connector, authErrorCode);
      throw new UnrecoverableError(CONNECTOR_ERROR_MESSAGES[authErrorCode]);
    }
    if (error) throw error;

    const changes = data!.changes ?? [];
    const ops: AnyBulkWriteOperation<DocumentsModelType>[] = [];
    const upsertFileIds: (string | undefined)[] = [];
    const removedFileIds: string[] = [];
    const changedFiles: drive_v3.Schema$File[] = [];
    for (const change of changes) {
      if (change.removed) {
        if (change.fileId) {
          removedFileIds.push(change.fileId);
          ops.push({ deleteOne: { filter: { userId, documentId: change.fileId } } });
          upsertFileIds.push(undefined);
        }
      } else if (change.file) {
        ops.push(toDocumentInsertOp(connector, change.file));
        upsertFileIds.push(change.file.id ?? undefined);
        changedFiles.push(change.file);
      }
    }

    await syncTrashedDocumentSchedules(userId, changedFiles);
    await cancelDeletionSchedules(userId, removedFileIds);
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
    connector.startPageToken = newStartPageToken;
    await connector.save();
  }

  await markConnectorActive(connectorId);
  await driveThumbnailQueue.add("driveThumbnail", { connectorId });
};
