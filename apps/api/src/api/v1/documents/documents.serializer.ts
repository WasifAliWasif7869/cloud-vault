import { config } from "../../../config/index.js";
import type { DocumentsModelType } from "../../../db/models/documents.model.js";
import FileModel, { type FilesModelType } from "../../../db/models/file.model.js";
import { edgeMediaUrl } from "../../../lib/edge-media.js";
import { fileCaptions } from "./files.shared.js";

export type DocumentWithFile = DocumentsModelType & {
  file?: FilesModelType | null;
};

const resolveFile = async (doc: DocumentWithFile) => {
  if (doc.file !== undefined) return doc.file;
  if (!doc.fileId) return null;
  return FileModel.findById(doc.fileId).lean();
};

const driveSyncStatus = (doc: DocumentsModelType) => {
  const meta = (doc.meta ?? {}) as unknown as Record<string, unknown>;
  if (typeof meta.revision !== "string") return "unsupported" as const;
  return meta.failedRevision === meta.revision ? ("failed" as const) : ("syncing" as const);
};

export const serializeDocumentForClient = async (doc: DocumentWithFile) => {
  const { file: _joinedFile, ...rest } = doc;
  const mimeType = doc.mimeType || "";

  if (doc.source === "GoogleDrive" && doc.type === "file" && !doc.fileId) {
    return {
      ...rest,
      status: driveSyncStatus(doc),
      fileUri: null,
      thumbnail: doc.thumbnail?.startsWith("thumbnails/") ? edgeMediaUrl(doc.documentId, "thumbnail") : null,
    };
  }

  const file = await resolveFile(doc);
  const thumbnailKey = file?.thumbnail || doc.thumbnail || "";
  if (thumbnailKey.startsWith("thumbnails/") || doc.source === "uploaded" || file) {
    const status = file?.status ?? "ready";
    const version = (file as { updatedAt?: Date } | null)?.updatedAt ?? null;
    const thumbnail =
      thumbnailKey && !/^https?:\/\//.test(thumbnailKey) ? edgeMediaUrl(doc.documentId, "thumbnail", version) : null;
    const meta: Record<string, unknown> = { ...doc.meta, ...file?.meta };
    const documentUrl = `${config.baseUrl}/api/v1/documents/${doc.documentId}`;
    const hlsPrefix = typeof meta.hlsPrefix === "string" ? meta.hlsPrefix : null;
    const spriteUris = meta.spriteUris;
    const hasSprites = Array.isArray(spriteUris) && spriteUris.length > 0;
    const captions =
      hlsPrefix && file && status === "ready"
        ? fileCaptions(file).map(({ file: captionFile, label, language, isDefault, isForced }) => ({
            src: edgeMediaUrl(doc.documentId, `hls/${captionFile}`, version),
            label,
            language,
            isDefault,
            isForced,
          }))
        : [];
    delete meta.spriteUris;
    delete meta.storyboardVtt;
    delete meta.hlsPrefix;
    delete meta.previewKey;
    const storyboard = hlsPrefix
      ? edgeMediaUrl(doc.documentId, "hls/thumbnails.vtt", version)
      : hasSprites
        ? `${documentUrl}/storyboard.vtt`
        : null;
    const fileUri =
      status !== "ready" && mimeType.startsWith("video/")
        ? null
        : hlsPrefix
          ? edgeMediaUrl(doc.documentId, "hls/master.m3u8", version)
          : file?.bucketKey
            ? edgeMediaUrl(doc.documentId, "original", version)
            : null;
    return {
      ...rest,
      status,
      thumbnail,
      fileUri,
      meta: { ...meta, storyboard, captions },
    };
  }

  return rest;
};

export type ClientDocument = Awaited<ReturnType<typeof serializeDocumentForClient>>;
