import type { Readable } from "node:stream";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getFileStream } from "../../../../lib/storage.js";
import { type MediaStreamResponse, streamDriveFile } from "../../integrations/use-cases/stream-drive-file.js";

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
  if (!mimeType.startsWith("video/") && !mimeType.startsWith("audio/") && !mimeType.startsWith("image/")) {
    throw AppError.badRequest("Streaming is only supported for video, audio, and image files");
  }

  if (doc.integrationId === "GoogleDrive") {
    return streamDriveFile({ userId, fileId: documentId, range });
  }

  if (!doc.fileUri) throw AppError.notFound("File not found");

  const object = await getFileStream(doc.fileUri, range);
  const headers: Record<string, string> = {
    "Content-Type": object.ContentType || mimeType,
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
