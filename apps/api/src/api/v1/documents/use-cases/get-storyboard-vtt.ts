import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { buildStoryboardVtt } from "../../../../lib/thumbnail/video-thumbnail.js";

export const getStoryboardVtt = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (!doc) throw AppError.notFound("Document not found");

  const file = doc.fileId ? await FileModel.findById(doc.fileId).select("meta").lean() : null;
  const meta = (file?.meta ?? doc.meta ?? {}) as Record<string, number | string[]>;
  const spriteKeys = (meta.spriteUris as string[]) ?? [];
  if (spriteKeys.length === 0) throw AppError.notFound("Storyboard not available for this document");

  const spriteUrls = await Promise.all(spriteKeys.map((key) => storage.generateSignedUrl(key)));

  return buildStoryboardVtt({
    spriteUrls,
    columns: meta.columns as number,
    rows: meta.rows as number,
    width: meta.width as number,
    height: meta.height as number,
    totalFrames: meta.totalFrames as number,
    interval: meta.interval as number,
    duration: meta.duration as number,
  });
};
