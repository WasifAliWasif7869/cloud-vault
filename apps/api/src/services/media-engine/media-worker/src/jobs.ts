export const MEDIA_PROCESSING_QUEUE = "mediaProcessing";
export const MEDIA_PROCESSED_QUEUE = "mediaProcessed";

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
