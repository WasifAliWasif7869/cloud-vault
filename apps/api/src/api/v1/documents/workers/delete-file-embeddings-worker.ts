import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { deleteFileEmbeddings } from "../use-cases/delete-file-embeddings.js";

const deleteFileEmbeddingsWorker = new Worker<{ fileId: string }>(
  "deleteFileEmbeddings",
  async (job) => {
    await deleteFileEmbeddings(job.data.fileId);
  },
  workerConfig(),
);

deleteFileEmbeddingsWorker.on("failed", (job, err) => {
  logger.error({ err, jobId: job?.id, fileId: job?.data.fileId }, "Failed to delete file embeddings");
});
