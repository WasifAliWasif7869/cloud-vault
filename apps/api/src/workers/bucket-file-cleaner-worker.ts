import { Worker } from "bullmq";
import { deleteFileFromBucket, deleteFolderFromBucket } from "../lib/storage.js";
import { workerConfig } from "../queues/queue.config.js";

const bucketFileCleanerWorker = new Worker<{ key?: string; prefix?: string }>(
  "bucketFileCleaner",
  async (job) => {
    if (job.data.prefix) await deleteFolderFromBucket(job.data.prefix);
    if (job.data.key) await deleteFileFromBucket(job.data.key);
  },
  workerConfig(),
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key ?? job?.data.prefix}`);
});
