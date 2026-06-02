import { Worker } from "bullmq";
import { config } from "../config/index.js";
import { deleteFileFromBucket } from "../lib/storage.js";

export const bucketFileCleanerWorker = new Worker<{ key: string }>(
  "bucketFileCleaner",
  async (job) => {
    const key = job.data.key;
    await deleteFileFromBucket(key);
  },
  { connection: { host: config.redisHost, port: config.redisPort } },
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key}`);
});
