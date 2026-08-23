import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import { fileDedupQueue } from "../queues/file-dedup.js";
import { dedupeStoredFiles } from "../use-cases/dedupe-files.js";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

fileDedupQueue.add("dedupeFiles", {}, { repeat: { every: ONE_DAY_MS }, jobId: "file-dedup" }).catch(console.error);

const fileDedupWorker = new Worker(
  "fileDedup",
  async () => {
    return await dedupeStoredFiles();
  },
  {
    connection: {
      host: config.redisHost,
      port: config.redisPort,
    },
  },
);

fileDedupWorker.on("completed", (job) => {
  console.info(`File dedup completed:`, job.returnvalue);
});

fileDedupWorker.on("failed", (_job, error) => {
  console.error("File dedup failed:", error);
});
