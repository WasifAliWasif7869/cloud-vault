import type { drive_v3 } from "@googleapis/drive";
import { UnrecoverableError } from "bullmq";
import type { AnyBulkWriteOperation } from "mongoose";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { logger } from "../../../../lib/logger.js";
import {
  emitDocumentsAdded,
  emitDocumentsDeleted,
  emitDocumentsUpdated,
  emitDriveSyncUpdated,
} from "../../../../types/socket.js";
import { recordSystemActivity } from "../../activity/activity.shared.js";
import { serializeDocumentForClient } from "../../documents/documents.serializer.js";
import { releaseFileReferences } from "../../documents/files.shared.js";
import {
  CONNECTOR_ERROR_MESSAGES,
  cancelDeletionSchedules,
  createDriveClientForConnector,
  DRIVE_FILE_FIELDS,
  driveAuthErrorCode,
  enqueueThumbnailCleanup,
  invalidateDriveAuth,
  markConnectorActive,
  partitionUpsertsByInsert,
  syncTrashedDocumentSchedules,
  toDocumentInsertOp,
} from "../drive.shared.js";
import { driveFullSycQueue } from "../queues/drive-full-sync.js";
import { enqueuePendingDriveMirrors } from "../queues/drive-mirror.js";
import { driveThumbnailQueue } from "../queues/drive-thumbnail.js";
import { listDriveFilesIntoVault } from "./run-full-sync.js";

export const runGoogleDriveDeltaSync = async (connectorId: string) => {
  const connector = await ConnectorModel.findById(connectorId);
  if (!connector) {
    logger.warn({ connectorId }, "Drive connector not found");
    return;
  }
  const userId = connector.userId.toString();

  const pageToken = connector.startPageToken;
  if (!pageToken) {
    await driveFullSycQueue.add("fullSyncQueue", { connectorId });
    return;
  }
  const drive = createDriveClientForConnector(connector);
  const hasLegacyDocuments = await DocumentsModel.exists({
    userId,
    connectorId: connector._id,
    type: "file",
    "meta.revision": { $exists: false },
  });
  if (hasLegacyDocuments) await listDriveFilesIntoVault(drive, connector);
  let cursor = pageToken;
  let newStartPageToken: string | undefined;
  const totals = { added: 0, updated: 0, removed: 0 };

  do {
    const [error, data] = await tryFn(async () => {
      const res = await drive.changes.list({
        pageToken: cursor,
        spaces: "drive",
        fields: `nextPageToken, newStartPageToken, changes(removed, fileId, file(${DRIVE_FILE_FIELDS}))`,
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
    const removedStoredFileIds = removedFileIds.length
      ? (
          await DocumentsModel.find({ userId, documentId: { $in: removedFileIds }, fileId: { $ne: null } })
            .select("fileId")
            .lean()
        ).flatMap((doc) => (doc.fileId ? [doc.fileId] : []))
      : [];
    if (ops.length) {
      const result = await DocumentsModel.bulkWrite(ops, { ordered: false });
      const { added, updated } = partitionUpsertsByInsert(upsertFileIds, result);
      emitDocumentsAdded(userId, added);
      totals.added += added.length;
      totals.updated += updated.length;
      if (updated.length) {
        const updatedDocs = await DocumentsModel.find({ userId, documentId: { $in: updated } }).lean();
        const serialized = await Promise.all(updatedDocs.map((doc) => serializeDocumentForClient(doc)));
        emitDocumentsUpdated(userId, serialized);
      }
    }
    emitDocumentsDeleted(userId, removedFileIds);
    totals.removed += removedFileIds.length;
    await releaseFileReferences(removedStoredFileIds);
    await enqueuePendingDriveMirrors(
      connectorId,
      userId,
      changedFiles.flatMap((file) => (file.id ? [file.id] : [])),
    );

    cursor = data!.nextPageToken || "";
    if (data!.newStartPageToken) newStartPageToken = data!.newStartPageToken;
  } while (cursor);

  if (newStartPageToken) {
    connector.startPageToken = newStartPageToken;
    await connector.save();
  }

  await markConnectorActive(connectorId);
  await enqueuePendingDriveMirrors(connectorId, userId);
  await driveThumbnailQueue.add("driveThumbnail", { connectorId });
  emitDriveSyncUpdated(userId, connectorId);
  if (totals.added + totals.updated + totals.removed > 0) {
    await recordSystemActivity(userId, {
      action: "integration.drive_sync_completed",
      target: {
        id: connectorId,
        name: connector.name || connector.accountEmail,
        type: "connector",
        source: "GoogleDrive",
      },
      metadata: totals,
    });
  }
};
