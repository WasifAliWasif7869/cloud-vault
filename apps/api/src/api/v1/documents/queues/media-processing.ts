import { Queue } from "bullmq";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export type MediaTarget = { kind: "file"; fileId: string } | { kind: "document"; userId: string; documentId: string };

export type MediaProcessingJob =
  | { type: "image"; sourceKey: string; thumbnailKey: string; target: MediaTarget; deleteSource?: boolean }
  | {
      type: "video";
      sourceKey: string;
      thumbnailKey: string;
      spriteKeyPrefix: string;
      target: MediaTarget;
      deleteSource?: boolean;
    };

export interface StoryboardMeta {
  spriteUris: string[];
  columns: number;
  rows: number;
  width: number;
  height: number;
  totalFrames: number;
  interval: number;
  duration: number;
}

export type MediaProcessedJob = MediaProcessingJob & {
  result: { ok: true; meta: StoryboardMeta | null } | { ok: false; error: string };
};

export const mediaProcessingQueue = new Queue<MediaProcessingJob>("mediaProcessing", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 3,
    backoff: { type: "exponential", delay: 30_000 },
  },
});
