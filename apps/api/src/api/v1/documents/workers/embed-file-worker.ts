import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { embedFile } from "../use-cases/embed-file.js";

export const embedFileWorker = new Worker<{ fileId: string }>(
  "embedFile",
  async (job) => {
    return await embedFile(job.data.fileId);
  },
  workerConfig({ concurrency: config.embedWorkerConcurrency }),
);

embedFileWorker.on("completed", (job) => {
  logger.info({ fileId: job.data.fileId, result: job.returnvalue }, "Embedded file");
});

embedFileWorker.on("failed", (job, err) => {
  logger.error({ err, jobId: job?.id, fileId: job?.data.fileId }, "Embedding job failed");
});
