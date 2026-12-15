import {
  KEYFRAME_FALLBACK_SECONDS,
  KEYFRAME_MIN_GAP_SECONDS,
  KEYFRAME_SCENE_THRESHOLD,
  MAX_EMBEDDABLE_IMAGE_SIZE,
  MAX_EMBEDDABLE_PDF_SIZE,
  MAX_EMBEDDABLE_TEXT_SIZE,
  MAX_KEYFRAMES,
  QDRANT_TEXT_COLLECTION,
  QDRANT_UPSERT_BATCH_SIZE,
  QDRANT_VISUAL_COLLECTION,
} from "../../../../config/constants.js";
import FileModel, { type FilesModelType } from "../../../../db/models/file.model.js";
import { inference } from "../../../../lib/inference.js";
import { extractPdfPages, probeMedia } from "../../../../lib/media-extract.js";
import { generateSignedUrl, getFileText } from "../../../../lib/storage.js";
import { ensureEmbeddingCollections, qdrantClient } from "../../../../qdrant/index.js";
import {
  chunkCode,
  chunkImageDescription,
  chunkMarkdown,
  chunkPdfPages,
  chunkPlainText,
  chunkPointId,
  chunkTranscript,
  chunkVideoAnalysis,
  type EmbeddingKind,
  embeddingKind,
  type TextChunk,
} from "../embeddings.shared.js";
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

const signedUrl = async (key: string) => {
  const url = await generateSignedUrl(key, SIGNED_URL_TTL_SECONDS);
  if (!url) throw new Error(`Failed to sign ${key}`);
  return url;
};

const keyframes = async (url: string, duration: number): Promise<VisualFrame[]> => {
  const minGapSeconds = Math.max(KEYFRAME_MIN_GAP_SECONDS, Math.ceil(duration / MAX_KEYFRAMES));
  const frames = await inference.embedKeyframes(url, {
    sceneThreshold: KEYFRAME_SCENE_THRESHOLD,
    minGapSeconds,
    fallbackSeconds: Math.max(KEYFRAME_FALLBACK_SECONDS, minGapSeconds),
    maxFrames: MAX_KEYFRAMES,
  });
  return frames.map((frame) => ({
    vector: frame.vector,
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
    case "audio":
    case "video": {
      const url = await signedUrl(file.bucketKey);
      const { duration, hasAudio, hasVideo } = await probeMedia(url);
      const transcript = hasAudio ? await inference.transcribe(url) : [];
      if (kind !== "video" || !hasVideo) return { chunks: chunkTranscript(transcript), frames: [] };
      const frames = await keyframes(url, duration);
      const analysis = await inference.analyzeVideo(url, duration, transcript);
      return { chunks: [...chunkTranscript(transcript), ...(analysis ? chunkVideoAnalysis(analysis) : [])], frames };
    }
    case "image": {
      if (size > MAX_EMBEDDABLE_IMAGE_SIZE) return none;
      const image = await inference.embedImage(file.bucketKey);
      if (!image) return none;
      return {
        chunks: chunkImageDescription(image),
        frames: [{ vector: image.vector, payload: { kind: "image" } }],
      };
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
  const vectors = chunks.length ? await inference.embedTexts(chunks.map((chunk) => chunk.text)) : [];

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
