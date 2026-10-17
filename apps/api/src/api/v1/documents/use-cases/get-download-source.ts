import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { fileNameWithExtension } from "../files.shared.js";

const DOWNLOAD_URL_TTL = 60 * 60;
const GOOGLE_APPS_MIME_PREFIX = "application/vnd.google-apps.";

export const getDownloadSource = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const doc = await DocumentsModel.findOne({ userId, documentId, trashed: { $ne: true } })
    .select("documentId name type mimeType size source fileId fileExtension")
    .lean();
  if (!doc) throw AppError.notFound("Document not found");
  if (doc.type === "folder") throw AppError.badRequest("Folders can't be downloaded yet");
  if (doc.mimeType?.startsWith(GOOGLE_APPS_MIME_PREFIX)) {
    throw AppError.badRequest("Google Docs, Sheets and Slides can't be downloaded directly");
  }

  const base = {
    documentId,
    name: fileNameWithExtension(doc.name, doc.fileExtension),
    mimeType: doc.mimeType || "application/octet-stream",
    size: doc.size ?? 0,
  };

  if (!doc.fileId) throw new AppError(409, "This file is still syncing from Google Drive");
  const file = await FileModel.findById(doc.fileId).select("bucketKey size").lean();
  if (!file?.bucketKey) throw AppError.notFound("File not found");
  const url = await storage.generateSignedUrl(file.bucketKey, DOWNLOAD_URL_TTL);
  if (!url) throw AppError.internal("Could not prepare the download. Please try again.");

  return {
    ...base,
    size: file.size ?? base.size,
    url,
    withCredentials: false,
    expiresAt: Date.now() + DOWNLOAD_URL_TTL * 1000,
  };
};
