import { Queue } from "bullmq";
import { tryFn } from "../../../../lib/global-functions.js";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export type MediaTarget = { kind: "file"; fileId: string } | { kind: "document"; userId: string; documentId: string };

export type MediaProcessingJob =
  | { type: "image"; sourceKey: string; thumbnailKey: string; target: MediaTarget; deleteSource?: boolean }
  | {
      type: "video";
      sourceKey: string;
      thumbnailKey: string;
      outputPrefix: string;
      target: MediaTarget;
      deleteSource?: boolean;
    };

export interface CaptionTrack {
  file: string;
  label: string;
  language: string | null;
  isDefault: boolean;
  isForced: boolean;
}

export interface VideoMeta {
  hlsPrefix: string;
  renditions: string[];
  duration: number;
  width: number;
  height: number;
  storyboard: { interval: number; columns: number; rows: number; width: number; height: number };
  captions?: CaptionTrack[];
}

export type MediaProcessedJob = MediaProcessingJob & {
  result: { ok: true; meta: VideoMeta | null } | { ok: false; error: string };
};

export const mediaProcessingQueue = new Queue<MediaProcessingJob>("mediaProcessing", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 3,
    backoff: { type: "exponential", delay: 30_000 },
  },
});

const videoOutputPrefix = (sourceKey: string) => {
  const withoutExtension = sourceKey.replace(/\.[^./]+$/, "");
  return withoutExtension === sourceKey ? `${sourceKey}.hls` : withoutExtension;
};

const removeFinishedJob = async (jobId: string) => {
  const previous = await mediaProcessingQueue.getJob(jobId);
  if (previous && ((await previous.isFailed()) || (await previous.isCompleted()))) await previous.remove();
};

export const removeMediaJobs = async (fileId: string) => {
  const jobId = `video-${fileId}`;
  const job = await mediaProcessingQueue.getJob(jobId);
  if (!job || (await job.isActive())) return;
  const [error] = await tryFn(() => job.remove());
  if (error) console.error(`Failed to remove media job ${jobId}:`, error);
};

export const enqueueVideoProcessing = async (fileId: string, sourceKey: string) => {
  const jobId = `video-${fileId}`;
  await removeFinishedJob(jobId);

  const outputPrefix = videoOutputPrefix(sourceKey);
  await mediaProcessingQueue.add(
    "video",
    {
      type: "video",
      sourceKey,
      thumbnailKey: `${outputPrefix}/thumbnail.jpg`,
      outputPrefix,
      target: { kind: "file", fileId },
    },
    { jobId },
  );
};
