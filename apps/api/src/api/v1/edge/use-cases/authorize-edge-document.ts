import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { hashSessionToken, resolveSession } from "../../../../lib/session.js";
import { fileHlsPrefix, filePreviewKey } from "../../documents/files.shared.js";

export const authorizeEdgeDocument = async ({
  sessionToken,
  userAgent,
  documentId,
}: {
  sessionToken: string;
  userAgent: string;
  documentId: string;
}) => {
  const session = await resolveSession(hashSessionToken(sessionToken), userAgent);
  if (!session) throw AppError.unauthorized("Session is invalid or expired");

  const document = await DocumentsModel.findOne({ userId: session.user._id, documentId })
    .select("fileId source mimeType thumbnail")
    .lean();
  if (!document) throw AppError.notFound("Document not found");

  const file = document.fileId
    ? await FileModel.findById(document.fileId).select("bucketKey thumbnail status meta").lean()
    : null;
  const mimeType = document.mimeType || null;
  const ready = (file?.status ?? "ready") === "ready";
  const isVideo = mimeType?.startsWith("video/") ?? false;
  const thumbnailKey = file?.thumbnail || document.thumbnail || null;
  const hlsPrefix = file && ready ? fileHlsPrefix(file) : null;
  const canServeOriginal = document.source === "uploaded" && !!file?.bucketKey && (ready || !isVideo);
  const previewKey = file && ready ? filePreviewKey(file) : null;

  return {
    thumbnail: thumbnailKey && !/^https?:\/\//.test(thumbnailKey) ? { key: thumbnailKey } : null,
    original: canServeOriginal ? { key: file.bucketKey, contentType: mimeType } : null,
    hls: hlsPrefix ? { prefix: hlsPrefix } : null,
    preview: previewKey ? { key: previewKey, contentType: "application/pdf" } : null,
  };
};
