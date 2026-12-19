import { UnrecoverableError, Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import type { DriveMirrorJob } from "../queues/drive-mirror.js";
import { markDriveMirrorFailed, mirrorDriveFile } from "../use-cases/mirror-drive-file.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const driveMirrorWorker = new Worker<DriveMirrorJob>(
  "driveMirror",
  async (job) => {
    await mirrorDriveFile(job.data);
  },
  { ...driveWorkerOptions, concurrency: 2 },
);

driveMirrorWorker.on("failed", (job, error) => {
  logger.error({ err: error, jobId: job?.id }, "Drive mirror job failed");
  if (!job) return;
  const exhausted = error instanceof UnrecoverableError || job.attemptsMade >= (job.opts.attempts ?? 1);
  if (exhausted)
    markDriveMirrorFailed(job.data).catch((err) =>
      logger.error({ err, jobId: job.id }, "Failed to mark Drive mirror failed"),
    );
});
