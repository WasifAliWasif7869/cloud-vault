import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { fileDedupQueue } from "../queues/file-dedup.js";
import { dedupeStoredFiles } from "../use-cases/dedupe-files.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

fileDedupQueue
  .add("dedupeFiles", {}, { repeat: { every: ONE_DAY_MS }, jobId: "file-dedup" })
  .catch((err) => logger.error({ err }, "Failed to schedule file dedup"));

const fileDedupWorker = new Worker(
  "fileDedup",
  async () => {
    return await dedupeStoredFiles();
  },
  workerConfig(),
);

fileDedupWorker.on("completed", (job) => {
  logger.info(job.returnvalue, "File dedup completed");
});

fileDedupWorker.on("failed", (_job, error) => {
  logger.error({ err: error }, "File dedup failed");
});
