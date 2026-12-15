import { UnrecoverableError, Worker } from "bullmq";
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
  console.error(`Drive mirror job ${job?.id} failed with error: ${error.message}`);
  if (!job) return;
  const exhausted = error instanceof UnrecoverableError || job.attemptsMade >= (job.opts.attempts ?? 1);
  if (exhausted) markDriveMirrorFailed(job.data).catch(console.error);
});
