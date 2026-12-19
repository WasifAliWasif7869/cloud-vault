import { randomUUID } from "node:crypto";
import { UnrecoverableError } from "bullmq";
import { type Function_, type FunctionCall, ModalClient, type Queue } from "modal";
import { config } from "./config.ts";
import type { MediaProcessingJob, RemoteEvent, VideoMeta } from "./jobs.ts";
import { logger } from "./logger.ts";

const PROGRESS_QUEUE = "cloudvault-media-progress";
const PROGRESS_POLL_MS = 5000;

type RemoteOutcome = Exclude<RemoteEvent, { type: "progress" }>;

let runtime: { client: ModalClient; processVideo: Function_; progress: Queue } | null = null;
const activeCalls = new Set<FunctionCall>();

export const connectModal = async () => {
  if (!config.modal) throw new Error("Modal is only available with COMPUTE_BACKEND=modal");
  const { tokenId, tokenSecret, appName } = config.modal;
  const client = new ModalClient({ tokenId, tokenSecret });
  const processVideo = await client.functions.fromName(appName, "process_video").catch((error: Error) => {
    throw new Error(
      `Could not load process_video from Modal app "${appName}". Check MODAL_TOKEN_ID/MODAL_TOKEN_SECRET and run \`pnpm modal:deploy\`: ${error.message}`,
    );
  });
  const progress = await client.queues.fromName(PROGRESS_QUEUE, { createIfMissing: true });
  runtime = { client, processVideo, progress };
  return { app: appName };
};

const relayProgress = async (
  progress: Queue,
  partition: string,
  isActive: () => boolean,
  onProgress: (percent: number) => void,
) => {
  while (isActive()) {
    const percent: unknown = await progress.get({ partition, timeoutMs: PROGRESS_POLL_MS }).catch(() => null);
    if (isActive() && typeof percent === "number") onProgress(percent);
  }
};

export const runOnModal = async (
  data: MediaProcessingJob,
  onProgress: (percent: number) => void,
): Promise<VideoMeta | null> => {
  if (!runtime) throw new Error("Modal is not connected; call connectModal() at startup");
  const { processVideo, progress } = runtime;
  const progressKey = randomUUID();
  const call = await processVideo.spawn([data, progressKey]);
  activeCalls.add(call);
  void relayProgress(progress, progressKey, () => activeCalls.has(call), onProgress);

  try {
    const outcome = (await call.get()) as RemoteOutcome;
    if (outcome.type === "result") return outcome.meta;
    throw outcome.unrecoverable ? new UnrecoverableError(outcome.message) : new Error(outcome.message);
  } finally {
    activeCalls.delete(call);
  }
};

export const closeModal = async () => {
  await Promise.all(
    [...activeCalls].map((call) =>
      call
        .cancel()
        .catch((error: Error) =>
          logger.error({ err: error, callId: call.functionCallId }, "Failed to cancel Modal call"),
        ),
    ),
  );
  runtime?.client.close();
};
