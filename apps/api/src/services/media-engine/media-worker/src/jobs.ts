export const MEDIA_PROCESSING_QUEUE = "mediaProcessing";
export const MEDIA_PROCESSED_QUEUE = "mediaProcessed";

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
    }
  | {
      type: "document";
      sourceKey: string;
      previewKey: string;
      thumbnailKey: string;
      target: MediaTarget;
      deleteSource?: boolean;
    };

export interface DocumentMeta {
  previewKey: string;
}

export interface VideoMeta {
  hlsPrefix: string;
  renditions: string[];
  duration: number;
  width: number;
  height: number;
  storyboard: { interval: number; columns: number; rows: number; width: number; height: number };
}

export type MediaProcessedJob = MediaProcessingJob & {
  result: { ok: true; meta: VideoMeta | DocumentMeta | null } | { ok: false; error: string };
};
