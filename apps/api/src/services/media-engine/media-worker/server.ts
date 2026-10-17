import { type Job, Queue, UnrecoverableError, Worker } from "bullmq";
import { config } from "./src/config.ts";
import { detectVideoEncoder } from "./src/encoder.ts";
import { generateImageThumbnail } from "./src/image.ts";
import {
  MEDIA_PROCESSED_QUEUE,
  MEDIA_PROCESSING_QUEUE,
  type MediaProcessedJob,
  type MediaProcessingJob,
  type VideoMeta,
} from "./src/jobs.ts";
import { processVideo } from "./src/video.ts";

const connection = { url: config.redisUrl };

const mediaProcessedQueue = new Queue<MediaProcessedJob>(MEDIA_PROCESSED_QUEUE, {
  connection,
  defaultJobOptions: {
    removeOnComplete: { count: 10 },
    removeOnFail: { count: 10 },
    attempts: 5,
    backoff: { type: "exponential", delay: 1000 },
  },
});

const processMedia = async (job: Job<MediaProcessingJob>): Promise<VideoMeta | null> => {
  const { data } = job;
  if (data.type === "image") {
    await generateImageThumbnail(data.sourceKey, data.thumbnailKey);
    return null;
  }
  if (data.type === "video") {
    console.info(`Media job ${job.id} (video) started`, { sourceKey: data.sourceKey, target: data.target });
    return await processVideo({
      ...data,
      onProgress: (percent) => {
        console.info(`Media job ${job.id} (video) progress ${percent}%`);
        void job.updateProgress(percent).catch(console.error);
      },
    });
  }
  throw new UnrecoverableError(`Unsupported media job type ${(data as { type: unknown }).type}`);
};

const publishResult = (job: Job<MediaProcessingJob>, result: MediaProcessedJob["result"]) =>
  mediaProcessedQueue.add(
    "mediaProcessed",
    { ...job.data, result },
    { jobId: `mediaProcessed-${job.id}-${job.timestamp}` },
  );

const mediaWorker = new Worker<MediaProcessingJob>(
  MEDIA_PROCESSING_QUEUE,
  async (job) => {
    const meta = await processMedia(job);
    await publishResult(job, { ok: true, meta });
  },
  { connection, concurrency: config.concurrency },
);

mediaWorker.on("ready", async () => {
  const encoder = await detectVideoEncoder();
  console.info("media worker listening", { queue: MEDIA_PROCESSING_QUEUE, concurrency: config.concurrency, encoder });
});

mediaWorker.on("completed", (job) => {
  console.info(`Media job ${job.id} (${job.data.type}) completed`);
});

mediaWorker.on("failed", (job, error) => {
  console.error(`Media job ${job?.id} failed with error: ${error.message}`);
  if (!job) return;
  const exhausted = error instanceof UnrecoverableError || job.attemptsMade >= (job.opts.attempts ?? 1);
  if (exhausted) publishResult(job, { ok: false, error: error.message }).catch(console.error);
});

const shutdown = async (signal: string) => {
  console.info("shutting down", { signal });
  setTimeout(() => process.exit(0), 30_000).unref();
  await mediaWorker.close();
  await mediaProcessedQueue.close();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
