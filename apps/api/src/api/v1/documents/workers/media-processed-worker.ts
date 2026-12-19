import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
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
  logger.error({ err, jobId: job?.id }, "Media result job failed");
});
