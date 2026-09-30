import {
  KEYFRAME_FALLBACK_SECONDS,
  KEYFRAME_MIN_GAP_SECONDS,
  KEYFRAME_SCENE_THRESHOLD,
  MAX_EMBEDDABLE_IMAGE_SIZE,
  MAX_EMBEDDABLE_PDF_SIZE,
  MAX_EMBEDDABLE_TEXT_SIZE,
  MAX_KEYFRAMES,
  MAX_TRANSCRIBE_SECONDS,
  QDRANT_TEXT_COLLECTION,
  QDRANT_UPSERT_BATCH_SIZE,
  QDRANT_VISUAL_COLLECTION,
  TRANSCRIBE_WINDOW_SECONDS,
} from "../../../../config/constants.js";
import FileModel, { type FilesModelType } from "../../../../db/models/file.model.js";
import { embedImages, embedTexts, type TranscriptSegment, transcribeAudio } from "../../../../lib/ai-models.js";
import { decodeAudioWindow, extractKeyframes, extractPdfPages, probeMedia } from "../../../../lib/media-extract.js";
import { generateSignedUrl, getFileStream, getFileText } from "../../../../lib/storage.js";
import { ensureEmbeddingCollections, qdrantClient } from "../../../../qdrant/index.js";
import {
  chunkCode,
  chunkMarkdown,
  chunkPdfPages,
  chunkPlainText,
  chunkPointId,
  chunkTranscript,
  type EmbeddingKind,
  embeddingKind,
  type TextChunk,
} from "../embeddings.shared.js";
import { filePreviewKey } from "../files.shared.js";
import { deleteFileEmbeddings } from "./delete-file-embeddings.js";

type PayloadValue = string | number | undefined;
type VisualFrame = { vector: number[]; payload: Record<string, PayloadValue> };
type Extracted = { chunks: TextChunk[]; frames: VisualFrame[] };

const SIGNED_URL_TTL_SECONDS = 6 * 60 * 60;

const toPayloadValue = (value: string | number) => {
  if (typeof value === "string") return { kind: { case: "stringValue" as const, value } };
  if (Number.isInteger(value)) return { kind: { case: "integerValue" as const, value: BigInt(value) } };
  return { kind: { case: "doubleValue" as const, value } };
};

const toPayload = (record: Record<string, PayloadValue>) =>
  Object.fromEntries(
    Object.entries(record).flatMap(([key, value]) =>
      value === undefined || value === "" ? [] : [[key, toPayloadValue(value)] as const],
    ),
  );

const readBuffer = async (key: string) => {
  const object = await getFileStream(key);
  if (!object.Body) throw new Error(`Failed to read ${key}`);
  return Buffer.from(await object.Body.transformToByteArray());
};

const signedUrl = async (key: string) => {
  const url = await generateSignedUrl(key, SIGNED_URL_TTL_SECONDS);
  if (!url) throw new Error(`Failed to sign ${key}`);
  return url;
};

const transcribe = async (url: string, duration: number) => {
  const segments: TranscriptSegment[] = [];
  const limit = Math.min(duration, MAX_TRANSCRIBE_SECONDS);
  for (let start = 0; start < limit; start += TRANSCRIBE_WINDOW_SECONDS) {
    const samples = await decodeAudioWindow(url, start, Math.min(TRANSCRIBE_WINDOW_SECONDS, limit - start));
    if (samples.length) segments.push(...(await transcribeAudio(samples, start)));
  }
  return chunkTranscript(segments);
};

const keyframes = async (url: string, duration: number): Promise<VisualFrame[]> => {
  const minGapSeconds = Math.max(KEYFRAME_MIN_GAP_SECONDS, Math.ceil(duration / MAX_KEYFRAMES));
  const frames = await extractKeyframes(url, {
    sceneThreshold: KEYFRAME_SCENE_THRESHOLD,
    minGapSeconds,
    fallbackSeconds: Math.max(KEYFRAME_FALLBACK_SECONDS, minGapSeconds),
    maxFrames: MAX_KEYFRAMES,
  });
  const vectors = await embedImages(frames.map((frame) => frame.image));
  return frames.map((frame, index) => ({
    vector: vectors[index] ?? [],
    payload: { kind: "keyframe", timestamp: frame.timestamp },
  }));
};

const extract = async (kind: EmbeddingKind, file: FilesModelType): Promise<Extracted> => {
  const size = file.size ?? 0;
  const none = { chunks: [], frames: [] };

  switch (kind) {
    case "markdown":
    case "code":
    case "text": {
      if (size > MAX_EMBEDDABLE_TEXT_SIZE) return none;
      const text = await getFileText(file.bucketKey);
      const chunker = { markdown: chunkMarkdown, code: chunkCode, text: chunkPlainText }[kind];
      return { chunks: chunker(text), frames: [] };
    }
    case "pdf": {
      if (size > MAX_EMBEDDABLE_PDF_SIZE) return none;
      return { chunks: chunkPdfPages(await extractPdfPages(file.bucketKey)), frames: [] };
    }
    case "document": {
      const previewKey = filePreviewKey(file);
      if (!previewKey) return none;
      return { chunks: chunkPdfPages(await extractPdfPages(previewKey)), frames: [] };
    }
    case "audio":
    case "video": {
      const url = await signedUrl(file.bucketKey);
      const { duration, hasAudio, hasVideo } = await probeMedia(url);
      const chunks = hasAudio ? await transcribe(url, duration) : [];
      const frames = kind === "video" && hasVideo ? await keyframes(url, duration) : [];
      return { chunks, frames };
    }
    case "image": {
      if (size > MAX_EMBEDDABLE_IMAGE_SIZE) return none;
      const [vector] = await embedImages([await readBuffer(file.bucketKey)]);
      return { chunks: [], frames: vector ? [{ vector, payload: { kind: "image" } }] : [] };
    }
  }
};

const upsertPoints = async (
  collectionName: string,
  points: { id: string; vector: number[]; payload: Record<string, PayloadValue> }[],
) => {
  for (let i = 0; i < points.length; i += QDRANT_UPSERT_BATCH_SIZE) {
    await qdrantClient.api("points").upsert({
      collectionName,
      wait: true,
      points: points.slice(i, i + QDRANT_UPSERT_BATCH_SIZE).map(({ id, vector, payload }) => ({
        id: { pointIdOptions: { case: "uuid", value: id } },
        vectors: { vectorsOptions: { case: "vector", value: { data: vector } } },
        payload: toPayload(payload),
      })),
    });
  }
};

export const embedFile = async (fileId: string) => {
  const file = await FileModel.findById(fileId).lean();
  if (!file) return { skipped: "missing" };

  const kind = embeddingKind(file.mimeType, file.bucketKey);
  if (!kind) return { skipped: "unsupported" };

  const { chunks, frames } = await extract(kind, file);
  const vectors = chunks.length ? await embedTexts(chunks.map((chunk) => chunk.text)) : [];

  await deleteFileEmbeddings(fileId);
  await ensureEmbeddingCollections();
  const chunkKind = kind === "audio" || kind === "video" ? "transcript" : kind;
  await upsertPoints(
    QDRANT_TEXT_COLLECTION,
    chunks.map(({ text, ...location }, index) => ({
      id: chunkPointId(fileId, index),
      vector: vectors[index] ?? [],
      payload: { fileId, kind: chunkKind, chunkIndex: index, text, ...location },
    })),
  );
  await upsertPoints(
    QDRANT_VISUAL_COLLECTION,
    frames.map(({ vector, payload }, index) => ({
      id: chunkPointId(fileId, index),
      vector,
      payload: { fileId, frameIndex: index, ...payload },
    })),
  );

  return { kind, chunks: chunks.length, frames: frames.length };
};
