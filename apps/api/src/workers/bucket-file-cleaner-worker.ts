import { Worker } from "bullmq";
import { cleanBucketFile } from "../api/v1/my-uploads/my-uploads.service.js";
import { config } from "../config/index.js";

const bucketFileCleanerWorker = new Worker<{ key: string }>(
  "bucketFileCleaner",
  async (job) => {
    await cleanBucketFile(job.data.key);
  },
  { connection: { host: config.redisHost, port: config.redisPort } },
);

bucketFileCleanerWorker.on("failed", (job) => {
  console.error(`failed to delete image of key ${job?.data.key}`);
});
