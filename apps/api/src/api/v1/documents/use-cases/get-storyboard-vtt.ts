import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { buildStoryboardVtt } from "../../../../lib/thumbnail/video-thumbnail.js";
import { fileHlsPrefix } from "../files.shared.js";

const SPRITE_URL_TTL_SECONDS = 6 * 60 * 60;

const getHlsStoryboardVtt = async (prefix: string) => {
  const content = await storage.getFileText(`${prefix}/thumbnails.vtt`);
  const signedSheets = new Map<string, Promise<string | null>>();
  const signSheet = (sheet: string) => {
    if (!signedSheets.has(sheet)) {
      signedSheets.set(sheet, storage.generateSignedUrl(`${prefix}/${sheet}`, SPRITE_URL_TTL_SECONDS));
    }
    return signedSheets.get(sheet)!;
  };

  const lines = await Promise.all(
    content.split("\n").map(async (line) => {
      if (!line.startsWith("storyboards/")) return line;
      const [sheet = "", fragment = ""] = line.split("#");
      return `${(await signSheet(sheet)) ?? sheet}#${fragment}`;
    }),
  );
  return lines.join("\n");
};

export const getStoryboardVtt = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).lean();
  if (!doc) throw AppError.notFound("Document not found");

  const file = doc.fileId ? await FileModel.findById(doc.fileId).select("status meta").lean() : null;
  const hlsPrefix = file ? fileHlsPrefix(file) : null;
  if (hlsPrefix) return getHlsStoryboardVtt(hlsPrefix);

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
