import { type Job, Queue, UnrecoverableError, Worker } from "bullmq";
import { config, requireEnv } from "./src/config.ts";
import { detectVideoEncoder } from "./src/encoder.ts";
import {
  MEDIA_PROCESSED_QUEUE,
  MEDIA_PROCESSING_QUEUE,
  type MediaProcessedJob,
  type MediaProcessingJob,
} from "./src/jobs.ts";
import { closeModal, connectModal, runOnModal } from "./src/modal.ts";
import { runMediaJob } from "./src/pipeline.ts";

const connection = { url: requireEnv("REDIS_URL") };

if (config.computeBackend === "modal") {
  console.info("connecting to Modal", { app: config.modal?.appName });
  console.info("Modal ready", await connectModal());
}

const runJob = (data: MediaProcessingJob, onProgress: (percent: number) => void) =>
  config.computeBackend === "modal" && data.type === "video"
    ? runOnModal(data, onProgress)
    : runMediaJob(data, onProgress);

const mediaProcessedQueue = new Queue<MediaProcessedJob>(MEDIA_PROCESSED_QUEUE, {
  connection,
  defaultJobOptions: {
    removeOnComplete: config.completedJobsRetention,
    removeOnFail: config.failedJobsRetention,
    attempts: 5,
    backoff: { type: "exponential", delay: 1000 },
  },
});

const processMedia = (job: Job<MediaProcessingJob>) => {
  const { data } = job;
  if (data.type === "video") {
    console.info(`Media job ${job.id} (video) started`, {
      sourceKey: data.sourceKey,
      target: data.target,
      compute: config.computeBackend,
    });
  }
  return runJob(data, (percent) => {
    console.info(`Media job ${job.id} (${data.type}) progress ${percent}%`);
    void job.updateProgress(percent).catch(console.error);
  });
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
  {
    connection,
    concurrency: config.concurrency,
    removeOnComplete: config.completedJobsRetention,
    removeOnFail: config.failedJobsRetention,
  },
);

mediaWorker.on("ready", async () => {
  const encoder = config.computeBackend === "local" ? await detectVideoEncoder() : "remote";
  console.info("media worker listening", {
    queue: MEDIA_PROCESSING_QUEUE,
    concurrency: config.concurrency,
    compute: config.computeBackend,
    encoder,
  });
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
  await closeModal();
  await mediaWorker.close();
  await mediaProcessedQueue.close();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
