import { config } from "../../../config/index.js";
import type { DocumentsModelType } from "../../../db/models/documents.model.js";
import FileModel, {
  type FilesModelType,
} from "../../../db/models/file.model.js";
import { edgeMediaUrl } from "../../../lib/edge-media.js";
import * as storage from "../../../lib/storage.js";

export type DocumentWithFile = DocumentsModelType & {
  file?: FilesModelType | null;
};

const resolveFile = async (doc: DocumentWithFile) => {
  if (doc.file !== undefined) return doc.file;
  if (!doc.fileId) return null;
  return FileModel.findById(doc.fileId).lean();
};

export const serializeDocumentForClient = async (doc: DocumentWithFile) => {
  const { file: _joinedFile, ...rest } = doc;
  const mimeType = doc.mimeType || "";
  const isStreamable =
    mimeType.startsWith("video/") ||
    mimeType.startsWith("audio/") ||
    mimeType.startsWith("image/");
  const streamUri =
    isStreamable && doc.documentId
      ? `${config.baseUrl}/api/v1/documents/${doc.documentId}/stream`
      : null;

  if (
    doc.source === "GoogleDrive" &&
    doc.thumbnail?.includes("googleusercontent.com")
  ) {
    return {
      ...rest,
      thumbnail: `https://drive.google.com/thumbnail?authuser=0&sz=w320&id=${doc.documentId}`,
      ...(streamUri ? { fileUri: streamUri } : {}),
    };
  }

  const file = await resolveFile(doc);
  const thumbnailKey = file?.thumbnail || doc.thumbnail || "";
  if (thumbnailKey.startsWith("thumbnails/") || doc.source === "uploaded") {
    const status = file?.status ?? "ready";
    const version = (file as { updatedAt?: Date } | null)?.updatedAt ?? null;
    const thumbnail = thumbnailKey
      ? (edgeMediaUrl(doc.documentId, "thumbnail", version) ??
        (await storage.generateSignedUrl(thumbnailKey)))
      : null;
    const meta: Record<string, unknown> = { ...doc.meta, ...file?.meta };
    const documentUrl = `${config.baseUrl}/api/v1/documents/${doc.documentId}`;
    const hlsPrefix =
      typeof meta.hlsPrefix === "string" ? meta.hlsPrefix : null;
    const spriteUris = meta.spriteUris;
    const hasSprites = Array.isArray(spriteUris) && spriteUris.length > 0;
    const previewKey =
      typeof meta.previewKey === "string" ? meta.previewKey : null;
    delete meta.spriteUris;
    delete meta.storyboardVtt;
    delete meta.hlsPrefix;
    delete meta.previewKey;
    const preview = previewKey
      ? (edgeMediaUrl(doc.documentId, "preview", version) ??
        (await storage.generateSignedUrl(previewKey)))
      : null;
    const storyboard = hlsPrefix
      ? (edgeMediaUrl(doc.documentId, "hls/thumbnails.vtt") ??
        `${documentUrl}/storyboard.vtt`)
      : hasSprites
        ? `${documentUrl}/storyboard.vtt`
        : null;
    const original =
      doc.source === "uploaded" && file?.bucketKey
        ? edgeMediaUrl(doc.documentId, "original", version)
        : null;
    const fileUri =
      status !== "ready" && mimeType.startsWith("video/")
        ? null
        : hlsPrefix
          ? (edgeMediaUrl(doc.documentId, "hls/master.m3u8") ??
            `${documentUrl}/hls/master.m3u8`)
          : (original ??
            streamUri ??
            (await storage.generateSignedUrl(file?.bucketKey)));
    return {
      ...rest,
      status,
      thumbnail,
      fileUri,
      meta: { ...meta, storyboard, preview },
    };
  }

  return streamUri ? { ...rest, fileUri: streamUri } : rest;
};

export type ClientDocument = Awaited<
  ReturnType<typeof serializeDocumentForClient>
>;
