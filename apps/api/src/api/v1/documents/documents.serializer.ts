import { config } from "../../../config/index.js";
import type { DocumentsModelType } from "../../../db/models/documents.model.js";
import * as storage from "../../../lib/storage.js";

export const serializeDocumentForClient = async (doc: DocumentsModelType) => {
  const mimeType = doc.mimeType || "";
  const isStreamable = mimeType.startsWith("video/") || mimeType.startsWith("audio/") || mimeType.startsWith("image/");
  const streamUri =
    isStreamable && doc.documentId ? `${config.baseUrl}/api/v1/documents/${doc.documentId}/stream` : null;

  if (doc.integrationId === "GoogleDrive" && doc.thumbnail?.includes("googleusercontent.com")) {
    return {
      ...doc,
      thumbnail: `https://drive.google.com/thumbnail?authuser=0&sz=w320&id=${doc.documentId}`,
      ...(streamUri ? { fileUri: streamUri } : {}),
    };
  }

  const thumbnailKey = doc.thumbnail || "";
  if (thumbnailKey.startsWith("thumbnails/") || doc.integrationId === "uploaded") {
    const thumbnail = await storage.generateSignedUrl(thumbnailKey);
    const fileUri = streamUri ?? (await storage.generateSignedUrl(doc.fileUri));
    const meta: Record<string, unknown> = { ...doc.meta };
    const spriteUris = meta.spriteUris;
    const hasStoryboard = Array.isArray(spriteUris) && spriteUris.length > 0;
    delete meta.spriteUris;
    delete meta.storyboardVtt;
    const storyboard = hasStoryboard ? `${config.baseUrl}/api/v1/documents/${doc.documentId}/storyboard.vtt` : null;
    return { ...doc, thumbnail, fileUri, meta: { ...meta, storyboard } };
  }

  return streamUri ? { ...doc, fileUri: streamUri } : doc;
};

export type ClientDocument = Awaited<ReturnType<typeof serializeDocumentForClient>>;
