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
  captions: CaptionTrack[];
}

export type MediaProcessedJob = MediaProcessingJob & {
  result: { ok: true; meta: VideoMeta | null } | { ok: false; error: string };
};

export const REMOTE_EVENT_PREFIX = "@@media-event ";

export type RemoteEvent =
  | { type: "progress"; percent: number }
  | { type: "result"; meta: VideoMeta | null }
  | { type: "error"; message: string; unrecoverable: boolean };
