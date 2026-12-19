import { type Job, Queue, UnrecoverableError, Worker } from "bullmq";
import { BullMQOtel } from "bullmq-otel";
import { config, requireEnv } from "./src/config.ts";
import { detectVideoEncoder } from "./src/encoder.ts";
import {
  MEDIA_PROCESSED_QUEUE,
  MEDIA_PROCESSING_QUEUE,
  type MediaProcessedJob,
  type MediaProcessingJob,
} from "./src/jobs.ts";
import { logger } from "./src/logger.ts";
import { mediaJobDuration, startMetricsServer } from "./src/metrics.ts";
import { closeModal, connectModal, runOnModal } from "./src/modal.ts";
import { runMediaJob } from "./src/pipeline.ts";

const connection = { url: requireEnv("REDIS_URL") };
const telemetry = new BullMQOtel(config.serviceName);

if (config.computeBackend === "modal") {
  logger.info({ app: config.modal?.appName }, "Connecting to Modal");
  logger.info(await connectModal(), "Modal ready");
}

const runJob = (data: MediaProcessingJob, onProgress: (percent: number) => void) =>
  config.computeBackend === "modal" && data.type === "video"
    ? runOnModal(data, onProgress)
    : runMediaJob(data, onProgress);

const mediaProcessedQueue = new Queue<MediaProcessedJob>(MEDIA_PROCESSED_QUEUE, {
  connection,
  telemetry,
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
    logger.info(
      { jobId: job.id, sourceKey: data.sourceKey, target: data.target, compute: config.computeBackend },
      "Media job started",
    );
  }
  return runJob(data, (percent) => {
    logger.info({ jobId: job.id, type: data.type, percent }, "Media job progress");
    void job
      .updateProgress(percent)
      .catch((err) => logger.error({ err, jobId: job.id }, "Failed to update media job progress"));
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
    const compute = config.computeBackend === "modal" && job.data.type === "video" ? "modal" : "local";
    const end = mediaJobDuration.startTimer({ type: job.data.type, compute });
    const meta = await processMedia(job).catch((error: Error) => {
      end({ status: "failed" });
      throw error;
    });
    end({ status: "completed" });
    await publishResult(job, { ok: true, meta });
  },
  {
    connection,
    telemetry,
    concurrency: config.concurrency,
    removeOnComplete: config.completedJobsRetention,
    removeOnFail: config.failedJobsRetention,
  },
);

const metricsServer = startMetricsServer(config.metricsPort);

mediaWorker.on("ready", async () => {
  const encoder = config.computeBackend === "local" ? await detectVideoEncoder() : "remote";
  logger.info(
    { queue: MEDIA_PROCESSING_QUEUE, concurrency: config.concurrency, compute: config.computeBackend, encoder },
    "Media worker listening",
  );
});

mediaWorker.on("completed", (job) => {
  logger.info({ jobId: job.id, type: job.data.type }, "Media job completed");
});

mediaWorker.on("failed", (job, error) => {
  logger.error({ err: error, jobId: job?.id, type: job?.data.type }, "Media job failed");
  if (!job) return;
  const exhausted = error instanceof UnrecoverableError || job.attemptsMade >= (job.opts.attempts ?? 1);
  if (exhausted) {
    publishResult(job, { ok: false, error: error.message }).catch((err) =>
      logger.error({ err, jobId: job.id }, "Failed to publish media failure"),
    );
  }
});

const shutdown = async (signal: string) => {
  logger.info({ signal }, "Shutting down");
  setTimeout(() => process.exit(0), 30_000).unref();
  await closeModal();
  await mediaWorker.close();
  await mediaProcessedQueue.close();
  metricsServer.close();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
