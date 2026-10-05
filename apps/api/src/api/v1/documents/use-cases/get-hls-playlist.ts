import { config } from "../../../../config/index.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { AppError } from "../../../../lib/app-error.js";
import * as storage from "../../../../lib/storage.js";
import { fileHlsPrefix } from "../files.shared.js";

const SEGMENT_URL_TTL_SECONDS = 6 * 60 * 60;
const PLAYLIST_NAME = /^(master|\d{3,4}p|audio_\d+)\.m3u8$/;

export const resolveHlsPrefix = async ({ userId, documentId }: { userId: string; documentId: string }) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).select("fileId").lean();
  if (!doc?.fileId) throw AppError.notFound("Document not found");
  const file = await FileModel.findById(doc.fileId).select("status meta").lean();
  const prefix = file ? fileHlsPrefix(file) : null;
  if (file?.status !== "ready" || !prefix) throw AppError.notFound("Video is not ready for streaming");
  return prefix;
};

const rewriteUris = async (content: string, resolve: (uri: string) => Promise<string>) => {
  const lines = content.split("\n");
  const rewritten = await Promise.all(
    lines.map(async (line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (!trimmed.startsWith("#")) return resolve(trimmed);
      const uri = trimmed.match(/URI="([^"]+)"/)?.[1];
      return uri ? line.replace(`URI="${uri}"`, `URI="${await resolve(uri)}"`) : line;
    }),
  );
  return rewritten.join("\n");
};

export const getHlsPlaylist = async ({
  userId,
  documentId,
  playlist,
}: {
  userId: string;
  documentId: string;
  playlist: string;
}) => {
  if (!PLAYLIST_NAME.test(playlist)) throw AppError.notFound("Playlist not found");
  const prefix = await resolveHlsPrefix({ userId, documentId });
  const content = await storage.getFileText(`${prefix}/${playlist}`);

  if (playlist === "master.m3u8") {
    const baseUrl = `${config.baseUrl}/api/v1/documents/${documentId}/hls`;
    return rewriteUris(content, async (uri) => `${baseUrl}/${uri}`);
  }

  return rewriteUris(
    content,
    async (uri) => (await storage.generateSignedUrl(`${prefix}/${uri}`, SEGMENT_URL_TTL_SECONDS)) ?? uri,
  );
};
