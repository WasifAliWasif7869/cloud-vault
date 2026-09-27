import type { Readable } from "node:stream";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getFileStream } from "../../../../lib/storage.js";
import { type MediaStreamResponse, streamDriveFile } from "../../integrations/use-cases/stream-drive-file.js";

export const downloadDocument = async ({
  userId,
  documentId,
  range,
}: {
  userId: string;
  documentId: string;
  range?: string;
}): Promise<MediaStreamResponse> => {
  const doc = await DocumentsModel.findOne({ userId, documentId, type: "file", trashed: { $ne: true } }).lean();
  if (!doc) throw AppError.notFound("Document not found");

  if (doc.source === "GoogleDrive" && doc.connectorId) {
    return streamDriveFile({ userId, connectorId: doc.connectorId.toString(), fileId: documentId, range });
  }

  if (!doc.fileId) throw AppError.notFound("File not found");
  const file = await FileModel.findById(doc.fileId).select("bucketKey").lean();
  if (!file?.bucketKey) throw AppError.notFound("File not found");

  const object = await getFileStream(file.bucketKey, range);
  const headers: Record<string, string> = {
    "Content-Type": doc.mimeType || object.ContentType || "application/octet-stream",
    "Accept-Ranges": "bytes",
  };
  if (object.ContentLength != null) headers["Content-Length"] = String(object.ContentLength);
  if (object.ContentRange) headers["Content-Range"] = object.ContentRange;

  return { statusCode: object.ContentRange ? 206 : 200, headers, stream: object.Body as Readable };
};
