import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { emitDocumentsUpdated, emitDriveSyncUpdated } from "../../../../types/socket.js";
import { enqueueDriveMirror } from "../../integrations/queues/drive-mirror.js";
import { serializeDocumentForClient } from "../documents.serializer.js";
import { enqueueVideoProcessing } from "../queues/media-processing.js";
import { broadcastFileUpdate } from "./apply-processed-media.js";

const driveRetryRevision = (document: { documentId?: string | null; connectorId?: unknown; meta?: unknown }) => {
  const meta = (document.meta ?? {}) as Record<string, unknown>;
  const revision = meta.revision;
  if (!document.documentId || !document.connectorId || typeof revision !== "string") {
    throw AppError.badRequest("This Google Drive item can't be synced");
  }
  if (meta.failedRevision !== revision) {
    throw AppError.badRequest("Only documents that failed processing can be retried");
  }
  return revision;
};

export const retryDocumentProcessing = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const document = await DocumentsModel.findOne({ userId, documentId })
    .select("fileId documentId name type mimeType source parentId connectorId meta")
    .lean();
  if (!document) throw AppError.notFound("Document not found");

  if (document.source === "GoogleDrive" && !document.fileId) {
    const revision = driveRetryRevision(document);
    const connectorId = document.connectorId!.toString();
    await DocumentsModel.updateOne({ userId, documentId }, { $unset: { "meta.failedRevision": "" } });
    await enqueueDriveMirror({ connectorId, userId, documentId, revision });
    const updated = await DocumentsModel.findOne({ userId, documentId }).lean();
    if (updated) emitDocumentsUpdated(userId, [await serializeDocumentForClient(updated)]);
    emitDriveSyncUpdated(userId, connectorId);
    return document;
  }

  if (!document.fileId) throw AppError.notFound("Document not found");
  const file = await FileModel.findOneAndUpdate(
    { _id: document.fileId, status: "failed" },
    { $set: { status: "processing" } },
    { new: true },
  ).lean();
  if (!file) throw AppError.badRequest("Only documents that failed processing can be retried");

  const fileId = file._id.toString();
  await enqueueVideoProcessing(fileId, file.bucketKey);
  await broadcastFileUpdate(fileId);
  return document;
};
