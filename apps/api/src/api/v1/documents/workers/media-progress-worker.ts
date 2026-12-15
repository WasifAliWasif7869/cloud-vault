import { QueueEvents } from "bullmq";
import { config } from "../../../../config/index.js";
import { mediaProcessingQueue } from "../queues/media-processing.js";
import { broadcastProcessingProgress } from "../use-cases/broadcast-processing-progress.js";

const mediaProcessingEvents = new QueueEvents("mediaProcessing", {
  connection: { url: config.redisUrl },
});

const relayProgress = async (jobId: string, progress: number) => {
  const job = await mediaProcessingQueue.getJob(jobId);
  if (job?.data.type !== "video" || job.data.target.kind !== "file") return;
  await broadcastProcessingProgress(job.data.target.fileId, progress);
};

mediaProcessingEvents.on("progress", ({ jobId, data }) => {
  if (typeof data !== "number") return;
  relayProgress(jobId, data).catch(console.error);
});
