import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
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
  console.info(`Embedded file ${job.data.fileId}:`, job.returnvalue);
});

embedFileWorker.on("failed", (job, err) => {
  console.error(`Embedding job ${job?.id} failed with error: ${err.message}`);
});
