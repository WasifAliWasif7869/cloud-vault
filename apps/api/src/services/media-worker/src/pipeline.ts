import { UnrecoverableError } from "bullmq";
import { generateImageThumbnail } from "./image.ts";
import type { MediaProcessingJob, VideoMeta } from "./jobs.ts";
import { processVideo } from "./video.ts";

export const runMediaJob = async (
  data: MediaProcessingJob,
  onProgress: (percent: number) => void,
): Promise<VideoMeta | null> => {
  if (data.type === "image") {
    await generateImageThumbnail(data.sourceKey, data.thumbnailKey);
    return null;
  }
  if (data.type === "video") return await processVideo({ ...data, onProgress });
  throw new UnrecoverableError(`Unsupported media job type ${(data as { type: unknown }).type}`);
};
