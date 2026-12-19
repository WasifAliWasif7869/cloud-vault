import {
  type AutomaticSpeechRecognitionOutput,
  type AutomaticSpeechRecognitionPipeline,
  AutoProcessor,
  AutoTokenizer,
  CLIPTextModelWithProjection,
  CLIPVisionModelWithProjection,
  env,
  type FeatureExtractionPipeline,
  pipeline,
  RawImage,
  type Tensor,
} from "@huggingface/transformers";
import {
  EMBEDDING_BATCH_SIZE,
  MODEL_IDLE_TIMEOUT,
  SPEECH_MODEL,
  TEXT_EMBEDDING_MODEL,
  VISION_MODEL,
} from "../config/constants.js";
import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";

if (config.modelCacheDir) env.cacheDir = config.modelCacheDir;

type Disposable = { dispose: () => Promise<unknown> };

export type TranscriptSegment = { start: number; end: number; text: string };

const lazyModel = <T extends Disposable>(name: string, load: () => Promise<T>) => {
  let model: Promise<T> | null = null;
  let active = 0;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;

  const unload = async () => {
    const loaded = model;
    model = null;
    if (!loaded) return;
    await (await loaded)
      .dispose()
      .catch((error) => logger.error({ err: error, model: name }, "Failed to unload model"));
    logger.info({ model: name, idleSeconds: MODEL_IDLE_TIMEOUT / 1000 }, "Unloaded idle model");
  };

  return async <R>(task: (model: T) => Promise<R>) => {
    clearTimeout(idleTimer);
    active += 1;
    model ??= load().catch((error) => {
      model = null;
      throw error;
    });
    try {
      return await task(await model);
    } finally {
      active -= 1;
      if (active === 0) {
        idleTimer = setTimeout(() => void unload(), MODEL_IDLE_TIMEOUT);
        idleTimer.unref();
      }
    }
  };
};

const useTextModel = lazyModel(
  TEXT_EMBEDDING_MODEL,
  () => pipeline("feature-extraction", TEXT_EMBEDDING_MODEL, { dtype: "q8" }) as Promise<FeatureExtractionPipeline>,
);

const useSpeechModel = lazyModel(
  SPEECH_MODEL,
  () =>
    pipeline("automatic-speech-recognition", SPEECH_MODEL, {
      dtype: "q8",
    }) as Promise<AutomaticSpeechRecognitionPipeline>,
);

const useVisionModel = lazyModel(VISION_MODEL, async () => {
  const [processor, model] = await Promise.all([
    AutoProcessor.from_pretrained(VISION_MODEL),
    CLIPVisionModelWithProjection.from_pretrained(VISION_MODEL, { dtype: "q8" }),
  ]);
  return { processor, model, dispose: () => model.dispose() };
});

const useVisionTextModel = lazyModel(`${VISION_MODEL} (text)`, async () => {
  const [tokenizer, model] = await Promise.all([
    AutoTokenizer.from_pretrained(VISION_MODEL),
    CLIPTextModelWithProjection.from_pretrained(VISION_MODEL, { dtype: "q8" }),
  ]);
  return { tokenizer, model, dispose: () => model.dispose() };
});

export const embedTexts = (texts: string[]) =>
  useTextModel(async (model) => {
    const vectors: number[][] = [];
    for (let i = 0; i < texts.length; i += EMBEDDING_BATCH_SIZE) {
      const output = await model(texts.slice(i, i + EMBEDDING_BATCH_SIZE), { pooling: "cls", normalize: true });
      vectors.push(...(output.tolist() as number[][]));
    }
    return vectors;
  });

export const transcribeAudio = (samples: Float32Array, offsetSeconds = 0) =>
  useSpeechModel(async (model) => {
    const output = (await model(samples, {
      return_timestamps: true,
      chunk_length_s: 30,
      stride_length_s: 5,
    })) as AutomaticSpeechRecognitionOutput;
    return (output.chunks ?? []).flatMap(({ timestamp: [start, end], text }): TranscriptSegment[] =>
      text.trim() ? [{ start: offsetSeconds + start, end: offsetSeconds + (end ?? start), text: text.trim() }] : [],
    );
  });

export const embedImages = (images: Buffer[]) =>
  useVisionModel(async ({ processor, model }) => {
    const vectors: number[][] = [];
    for (let i = 0; i < images.length; i += EMBEDDING_BATCH_SIZE) {
      const batch = await Promise.all(
        images.slice(i, i + EMBEDDING_BATCH_SIZE).map((image) => RawImage.fromBlob(new Blob([new Uint8Array(image)]))),
      );
      const { image_embeds } = (await model(await processor(batch))) as { image_embeds: Tensor };
      vectors.push(...(image_embeds.normalize(2, -1).tolist() as number[][]));
    }
    return vectors;
  });

export const embedVisionTexts = (texts: string[]) =>
  useVisionTextModel(async ({ tokenizer, model }) => {
    const { text_embeds } = (await model(tokenizer(texts, { padding: true, truncation: true }))) as {
      text_embeds: Tensor;
    };
    return text_embeds.normalize(2, -1).tolist() as number[][];
  });
