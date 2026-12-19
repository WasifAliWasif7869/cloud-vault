import { QueueEvents } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { queueEventsConfig } from "../../../../queues/queue.config.js";
import { mediaProcessingQueue } from "../queues/media-processing.js";
import { broadcastProcessingProgress } from "../use-cases/broadcast-processing-progress.js";

const mediaProcessingEvents = new QueueEvents("mediaProcessing", queueEventsConfig());

const relayProgress = async (jobId: string, progress: number) => {
  const job = await mediaProcessingQueue.getJob(jobId);
  if (job?.data.type !== "video" || job.data.target.kind !== "file") return;
  await broadcastProcessingProgress(job.data.target.fileId, progress);
};

mediaProcessingEvents.on("progress", ({ jobId, data }) => {
  if (typeof data !== "number") return;
  relayProgress(jobId, data).catch((err) => logger.error({ err, jobId }, "Failed to relay media progress"));
});
