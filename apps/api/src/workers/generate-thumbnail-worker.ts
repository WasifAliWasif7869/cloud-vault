import { Worker } from "bullmq";
import { config } from "../config/index.js";
import type { DocumentsModelType } from "../db/models/documents.model.js";
import { generateThumbnail } from "../lib/thumbnail.js";

const generateThumbnailWorker = new Worker<DocumentsModelType>(
  "generateThumbnail",
  async (job) => {
    await generateThumbnail(job.data);
  },
  {
    connection: {
      host: config.redisHost,
      port: config.redisPort,
    },
  },
);

generateThumbnailWorker.on("completed", (job) => {
  console.info(`Job ${job.id} completed!`);
});

generateThumbnailWorker.on("failed", (job, err) => {
  console.error(err);
  console.error(`Job ${job?.id} failed with error: ${err.message}`);
});
