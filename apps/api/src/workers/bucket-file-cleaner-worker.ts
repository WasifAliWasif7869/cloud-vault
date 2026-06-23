import { Worker } from "bullmq";
import { deleteBucketFile } from "../api/v1/documents/documents.service.js";
import { config } from "../config/index.js";

const bucketFileCleanerWorker = new Worker<{ key: string }>(
  "bucketFileCleaner",
  async (job) => {
    await deleteBucketFile(job.data.key);
  },
  { connection: { host: config.redisHost, port: config.redisPort } },
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key}`);
});
