import { Worker } from "bullmq";
import { workerConfig } from "../../../../queues/queue.config.js";
import type { MediaProcessedJob } from "../queues/media-processing.js";
import { applyProcessedMedia } from "../use-cases/apply-processed-media.js";

const mediaProcessedWorker = new Worker<MediaProcessedJob>(
  "mediaProcessed",
  async (job) => {
    await applyProcessedMedia(job.data);
  },
  workerConfig(),
);

mediaProcessedWorker.on("failed", (job, err) => {
  console.error(err);
  console.error(`Media result ${job?.id} failed with error: ${err.message}`);
});
