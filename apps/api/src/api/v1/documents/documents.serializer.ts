import { config } from "../../../config/index.js";
import type { DocumentsModelType } from "../../../db/models/documents.model.js";
import * as storage from "../../../lib/storage.js";

export const serializeDocumentForClient = async (doc: DocumentsModelType) => {
  if (doc.integrationId === "GoogleDrive" && doc.thumbnail?.includes("googleusercontent.com")) {
    return {
      ...doc,
      thumbnail: `https://drive.google.com/thumbnail?authuser=0&sz=w320&id=${doc.documentId}`,
    };
  }

  const thumbnailKey = doc.thumbnail || "";
  if (thumbnailKey.startsWith("thumbnails/") || doc.integrationId === "uploaded") {
    const [thumbnail, fileUri] = await Promise.all([
      storage.generateSignedUrl(thumbnailKey),
      storage.generateSignedUrl(doc.fileUri),
    ]);
    const meta: Record<string, unknown> = { ...doc.meta };
    const spriteUris = meta.spriteUris;
    const hasStoryboard = Array.isArray(spriteUris) && spriteUris.length > 0;
    delete meta.spriteUris;
    delete meta.storyboardVtt;
    const storyboard = hasStoryboard ? `${config.baseUrl}/api/v1/documents/${doc.documentId}/storyboard.vtt` : null;
    return { ...doc, thumbnail, fileUri, meta: { ...meta, storyboard } };
  }

  return doc;
};

export type ClientDocument = Awaited<ReturnType<typeof serializeDocumentForClient>>;
