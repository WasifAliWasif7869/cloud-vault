import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import { deleteFileEmbeddings } from "../use-cases/delete-file-embeddings.js";

const deleteFileEmbeddingsWorker = new Worker<{ fileId: string }>(
  "deleteFileEmbeddings",
  async (job) => {
    await deleteFileEmbeddings(job.data.fileId);
  },
  { connection: { url: config.redisUrl } },
);

deleteFileEmbeddingsWorker.on("failed", (job, err) => {
  console.error(`Failed to delete embeddings of file ${job?.data.fileId}: ${err.message}`);
});
