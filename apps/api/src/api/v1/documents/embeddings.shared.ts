import { createHash } from "node:crypto";
import { EMBEDDING_CHUNK_SIZE } from "../../../config/constants.js";
import type { FilesModelType } from "../../../db/models/file.model.js";
import type { TranscriptSegment } from "../../../lib/ai-models.js";
import type { ImageDescription, VideoAnalysis } from "../../../lib/media-extract.js";
import type { FileIdLike } from "./files.shared.js";
import { deleteFileEmbeddingsQueue } from "./queues/delete-file-embeddings.js";
import { embedFileQueue } from "./queues/embed-file.js";

const MARKDOWN_FILE = /\.(md|markdown)$/i;
const PDF_FILE = /\.pdf$/i;
const CODE_FILE =
  /\.(ts|tsx|js|jsx|mjs|cjs|py|rb|go|rs|java|kt|swift|c|h|cc|cpp|hpp|cs|php|sh|bash|zsh|sql|ya?ml|toml|json|xml|html|css|scss|vue|svelte|dart|lua|r|scala)$/i;
const TEXT_FILE = /\.(txt|csv|log)$/i;
const VIDEO_FILE = /\.(mp4|mov|mkv|webm|avi|m4v)$/i;
const AUDIO_FILE = /\.(mp3|wav|m4a|aac|flac|ogg|opus)$/i;
const IMAGE_FILE = /\.(jpe?g|png|webp|gif|bmp|tiff?)$/i;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const FENCE = /^\s*(```|~~~)/;
const CAPTION_PREFIX = /^the image (shows|is|depicts)\s+/i;
const READABLE_TEXT = /[\p{L}\p{N}]{3,}/u;

export type EmbeddingKind = "markdown" | "pdf" | "code" | "text" | "video" | "audio" | "image";

export type TextChunk = {
  text: string;
  kind?: string;
  heading?: string;
  page?: number;
  startLine?: number;
  endLine?: number;
  start?: number;
  end?: number;
};

type EmbeddableFile = FilesModelType & { _id: FileIdLike };

export const embeddingKind = (mimeType?: string | null, bucketKey?: string | null): EmbeddingKind | null => {
  const key = bucketKey ?? "";
  const mime = mimeType ?? "";
  if (MARKDOWN_FILE.test(key)) return "markdown";
  if (mime === "application/pdf" || PDF_FILE.test(key)) return "pdf";
  if (CODE_FILE.test(key)) return "code";
  if (mime.startsWith("video/") || VIDEO_FILE.test(key)) return "video";
  if (mime.startsWith("audio/") || AUDIO_FILE.test(key)) return "audio";
  if (mime.startsWith("image/") || IMAGE_FILE.test(key)) return "image";
  if (mime.startsWith("text/") || TEXT_FILE.test(key)) return "text";
  return null;
};

export const enqueueFileEmbedding = async (file: EmbeddableFile) => {
  const kind = embeddingKind(file.mimeType, file.bucketKey);
  if (!kind) return;
  const fileId = String(file._id);
  await embedFileQueue.add("embedFile", { fileId }, { jobId: `embed-${fileId}` });
};

export const enqueueEmbeddingDeletion = async (fileIds: FileIdLike[]) => {
  for (const fileId of new Set(fileIds.map(String))) {
    await deleteFileEmbeddingsQueue.add("deleteFileEmbeddings", { fileId });
  }
};

export const chunkPointId = (fileId: string, index: number) => {
  const hex = createHash("sha256").update(`${fileId}:${index}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
};

const normalizeNewlines = (text: string) => text.replace(/\r\n?/g, "\n");

const splitLongText = (text: string) => {
  const pieces: string[] = [];
  for (let start = 0; start < text.length; start += EMBEDDING_CHUNK_SIZE) {
    pieces.push(text.slice(start, start + EMBEDDING_CHUNK_SIZE));
  }
  return pieces;
};

const packParagraphs = (body: string) => {
  const chunks: string[] = [];
  let current = "";
  for (const paragraph of body.split(/\n\s*\n/)) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    if (current && current.length + trimmed.length + 2 > EMBEDDING_CHUNK_SIZE) {
      chunks.push(current);
      current = "";
    }
    if (trimmed.length > EMBEDDING_CHUNK_SIZE) {
      chunks.push(...splitLongText(trimmed));
      continue;
    }
    current = current ? `${current}\n\n${trimmed}` : trimmed;
  }
  if (current) chunks.push(current);
  return chunks;
};

export const chunkMarkdown = (markdown: string): TextChunk[] => {
  const sections: { heading: string; lines: string[] }[] = [{ heading: "", lines: [] }];
  const headingPath: string[] = [];
  let inFence = false;

  for (const line of normalizeNewlines(markdown).split("\n")) {
    if (FENCE.test(line)) inFence = !inFence;
    const match = inFence ? null : HEADING.exec(line);
    if (match?.[1] && match[2]) {
      headingPath.splice(match[1].length - 1);
      headingPath[match[1].length - 1] = match[2];
      sections.push({ heading: headingPath.filter(Boolean).join(" > "), lines: [] });
      continue;
    }
    sections.at(-1)?.lines.push(line);
  }

  return sections.flatMap(({ heading, lines }) =>
    packParagraphs(lines.join("\n")).map((body) => ({ heading, text: heading ? `${heading}\n\n${body}` : body })),
  );
};

export const chunkPlainText = (text: string): TextChunk[] =>
  packParagraphs(normalizeNewlines(text)).map((chunk) => ({ text: chunk }));

export const chunkPdfPages = (pages: string[]): TextChunk[] =>
  pages.flatMap((page, index) => packParagraphs(normalizeNewlines(page)).map((text) => ({ text, page: index + 1 })));

export const chunkCode = (source: string): TextChunk[] => {
  const chunks: TextChunk[] = [];
  let lines: string[] = [];
  let startLine = 1;
  let length = 0;

  const flush = () => {
    const text = lines.join("\n").trim();
    if (text) chunks.push({ text, startLine, endLine: startLine + lines.length - 1 });
    startLine += lines.length;
    lines = [];
    length = 0;
  };

  for (const line of normalizeNewlines(source).split("\n")) {
    if (line.length > EMBEDDING_CHUNK_SIZE) {
      flush();
      for (const piece of splitLongText(line)) {
        if (piece.trim()) chunks.push({ text: piece, startLine, endLine: startLine });
      }
      startLine += 1;
      continue;
    }
    if (length && length + line.length + 1 > EMBEDDING_CHUNK_SIZE) flush();
    lines.push(line);
    length += line.length + 1;
  }
  flush();
  return chunks;
};

export const chunkTranscript = (segments: TranscriptSegment[]): TextChunk[] => {
  const chunks: TextChunk[] = [];
  let current: TextChunk | null = null;
  for (const segment of segments) {
    if (current && current.text.length + segment.text.length + 1 <= EMBEDDING_CHUNK_SIZE) {
      current.text = `${current.text} ${segment.text}`;
      current.end = segment.end;
      continue;
    }
    if (current) chunks.push(current);
    current = { text: segment.text, start: segment.start, end: segment.end };
  }
  if (current) chunks.push(current);
  return chunks;
};

const describeImage = ({ caption, text }: ImageDescription) => {
  const scene = caption?.replace(CAPTION_PREFIX, "").trim() ?? "";
  const onScreen = text && READABLE_TEXT.test(text) ? text.replace(/\s+/g, " ").trim() : "";
  return [scene && `${scene.charAt(0).toUpperCase()}${scene.slice(1)}`, onScreen && `Text in view: ${onScreen}`]
    .filter(Boolean)
    .join("\n")
    .slice(0, EMBEDDING_CHUNK_SIZE);
};

export const chunkImageDescription = (image: ImageDescription): TextChunk[] => {
  const text = describeImage(image);
  return text ? [{ text, kind: "caption" }] : [];
};

const clockTime = (seconds: number) => {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

export const chunkVideoAnalysis = ({ summary, timeline, onScreenText, tags }: VideoAnalysis): TextChunk[] => {
  const overview = [
    summary.trim(),
    tags.length ? `Tags: ${tags.join(", ")}` : "",
    onScreenText.length ? `Text in view: ${onScreenText.join(" · ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const scenes = timeline
    .filter(({ description }) => description.trim())
    .map(({ start, end, description }) => ({
      text: `${clockTime(start)}–${clockTime(end)}: ${description.trim()}`,
      kind: "scene",
      start,
      end,
    }));
  return [...(overview ? [{ text: overview.slice(0, EMBEDDING_CHUNK_SIZE), kind: "summary" }] : []), ...scenes];
};
