import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import { computeStoredFileCrc32 } from "../zip-plan.shared.js";

const computeChecksumWorker = new Worker<{ fileId: string }>(
  "computeChecksum",
  async (job) => {
    await computeStoredFileCrc32(job.data.fileId);
  },
  {
    connection: { url: config.redisUrl },
    concurrency: 2,
  },
);

computeChecksumWorker.on("failed", (job, err) => {
  console.error(`Checksum job ${job?.id} failed with error: ${err.message}`);
});
