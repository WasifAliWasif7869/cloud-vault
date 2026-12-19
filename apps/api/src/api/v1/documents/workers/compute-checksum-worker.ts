import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { computeStoredFileCrc32 } from "../zip-plan.shared.js";

const computeChecksumWorker = new Worker<{ fileId: string }>(
  "computeChecksum",
  async (job) => {
    await computeStoredFileCrc32(job.data.fileId);
  },
  workerConfig({ concurrency: 2 }),
);

computeChecksumWorker.on("failed", (job, err) => {
  logger.error({ err, jobId: job?.id, fileId: job?.data.fileId }, "Checksum job failed");
});
