import { config } from "../config/index.js";
import type { TranscriptSegment } from "./ai-models.js";
import { embedImages, embedTexts, embedVisionTexts } from "./ai-models.js";
import {
  extractKeyframes,
  type ImageEmbedding,
  type KeyframeOptions,
  type KeyframeVector,
  transcribeMedia,
  type VideoAnalysis,
} from "./media-extract.js";
import { modalInference } from "./modal-inference.js";
import { getFileStream } from "./storage.js";

const readBuffer = async (key: string) => {
  const object = await getFileStream(key);
  if (!object.Body) throw new Error(`Failed to read ${key}`);
  return Buffer.from(await object.Body.transformToByteArray());
};

const localInference = {
  embedTexts,
  embedQuery: async (query: string, visualPrompts: string[], signal: AbortSignal) => {
    signal.throwIfAborted();
    const [[text = []], visual] = await Promise.all([embedTexts([query]), embedVisionTexts(visualPrompts)]);
    return { text, visual };
  },
  embedImage: async (bucketKey: string): Promise<ImageEmbedding | undefined> => {
    const [vector] = await embedImages([await readBuffer(bucketKey)]);
    return vector && { vector };
  },
  transcribe: transcribeMedia,
  analyzeVideo: async (
    _url: string,
    _duration: number,
    _transcript: TranscriptSegment[],
  ): Promise<VideoAnalysis | null> => null,
  embedKeyframes: async (url: string, options: KeyframeOptions): Promise<KeyframeVector[]> => {
    const frames = await extractKeyframes(url, options);
    const vectors = await embedImages(frames.map((frame) => frame.image));
    return frames.map((frame, index) => ({ timestamp: frame.timestamp, vector: vectors[index] ?? [] }));
  },
};

export const inference = config.computeBackend === "modal" ? modalInference : localInference;
