import { Worker } from "bullmq";
import { config } from "../config/index.js";
import { deleteFileFromBucket } from "../lib/storage.js";

const bucketFileCleanerWorker = new Worker<{ key: string }>(
  "bucketFileCleaner",
  async (job) => {
    await deleteFileFromBucket(job.data.key);
  },
  { connection: { url: config.redisUrl } },
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key}`);
});
