import type { Readable } from "node:stream";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getFileStream } from "../../../../lib/storage.js";
import { type MediaStreamResponse, streamDriveFile } from "../../integrations/use-cases/stream-drive-file.js";

const STREAM_CHUNK_SIZE = 1024 * 1024;

export const streamDocument = async ({
  userId,
  documentId,
  range,
}: {
  userId: string;
  documentId: string;
  range?: string;
}): Promise<MediaStreamResponse> => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (!doc) throw AppError.notFound("Document not found");
  const mimeType = doc.mimeType || "";
  const isStreamable = mimeType.startsWith("video/") || mimeType.startsWith("audio/") || mimeType.startsWith("image/");
  if (!isStreamable) {
    throw AppError.badRequest("Streaming is only supported for video, audio, and image files");
  }

  const effectiveRange = isStreamable && !range ? `bytes=0-${STREAM_CHUNK_SIZE - 1}` : range;

  if (doc.source === "GoogleDrive" && doc.connectorId) {
    return streamDriveFile({
      userId,
      connectorId: doc.connectorId.toString(),
      fileId: documentId,
      range: effectiveRange,
    });
  }

  if (!doc.fileId) throw AppError.notFound("File not found");
  const file = await FileModel.findById(doc.fileId).select("bucketKey status").lean();
  if (!file?.bucketKey) throw AppError.notFound("File not found");
  if (file.status && file.status !== "ready" && mimeType.startsWith("video/")) {
    throw new AppError(409, "This video is still being processed");
  }

  const object = await getFileStream(file.bucketKey, effectiveRange);
  const headers: Record<string, string> = {
    "Content-Type": mimeType || object.ContentType || "application/octet-stream",
    "Accept-Ranges": "bytes",
  };
  if (object.ContentLength != null) headers["Content-Length"] = String(object.ContentLength);
  if (object.ContentRange) headers["Content-Range"] = object.ContentRange;

  return {
    statusCode: object.ContentRange ? 206 : 200,
    headers,
    stream: object.Body as Readable,
  };
};
