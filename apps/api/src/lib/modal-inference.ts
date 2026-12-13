import { type Function_, ModalClient } from "modal";
import { config } from "../config/index.js";
import type { TranscriptSegment } from "./ai-models.js";
import type { KeyframeOptions, KeyframeVector } from "./media-extract.js";
import { generateSignedUrl } from "./storage.js";

const SIGNED_URL_TTL_SECONDS = 6 * 60 * 60;
const METHODS = ["embed_texts", "embed_query", "embed_image", "embed_keyframes", "transcribe"] as const;
type MethodName = (typeof METHODS)[number];

let client: ModalClient | null = null;
let connection: Promise<Record<MethodName, Function_>> | null = null;

const connect = async () => {
  if (!config.modal) throw new Error("Modal is only available with COMPUTE_BACKEND=modal");
  const { tokenId, tokenSecret, appName } = config.modal;
  client = new ModalClient({ tokenId, tokenSecret });
  const embedder = await client.cls.fromName(appName, "Embedder").catch((error: Error) => {
    throw new Error(
      `Could not load Embedder from Modal app "${appName}". Check MODAL_TOKEN_ID/MODAL_TOKEN_SECRET and run \`pnpm modal:deploy\`: ${error.message}`,
    );
  });
  const instance = await embedder.instance();
  return Object.fromEntries(METHODS.map((name) => [name, instance.method(name)])) as Record<MethodName, Function_>;
};

export const connectModalInference = async () => {
  connection ??= connect().catch((error) => {
    connection = null;
    throw error;
  });
  await connection;
  return { app: config.modal?.appName };
};

export const closeModalInference = () => client?.close();

const call = async <T>(name: MethodName, ...args: unknown[]): Promise<T> => {
  await connectModalInference();
  const methods = await connection;
  if (!methods) throw new Error("Modal is not connected");
  return (await methods[name].remote(args)) as T;
};

const signedUrl = async (key: string) => {
  const url = await generateSignedUrl(key, SIGNED_URL_TTL_SECONDS);
  if (!url) throw new Error(`Failed to sign ${key}`);
  return url;
};

export const modalInference = {
  embedTexts: (texts: string[]) => call<number[][]>("embed_texts", texts),
  embedQuery: (query: string, visualPrompts: string[]) =>
    call<{ text: number[]; visual: number[][] }>("embed_query", query, visualPrompts),
  embedImage: async (bucketKey: string) => call<number[] | undefined>("embed_image", await signedUrl(bucketKey)),
  transcribe: (url: string) => call<TranscriptSegment[]>("transcribe", url),
  embedKeyframes: (url: string, options: KeyframeOptions) =>
    call<KeyframeVector[]>(
      "embed_keyframes",
      url,
      options.sceneThreshold,
      options.minGapSeconds,
      options.fallbackSeconds,
      options.maxFrames,
    ),
};
