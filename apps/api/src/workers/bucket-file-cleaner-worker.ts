import { Worker } from "bullmq";
import { config } from "../config/index.js";
import { deleteFileFromBucket, deleteFolderFromBucket } from "../lib/storage.js";

const bucketFileCleanerWorker = new Worker<{ key?: string; prefix?: string }>(
  "bucketFileCleaner",
  async (job) => {
    if (job.data.prefix) await deleteFolderFromBucket(job.data.prefix);
    if (job.data.key) await deleteFileFromBucket(job.data.key);
  },
  { connection: { url: config.redisUrl } },
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key ?? job?.data.prefix}`);
});
