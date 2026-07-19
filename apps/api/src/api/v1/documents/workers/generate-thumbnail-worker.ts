import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import type { DocumentsModelType } from "../../../../db/models/documents.model.js";
import { generateImageThumbnail } from "../../../../lib/thumbnail/image-thumbnail.js";
import { generateVideoStoryboard } from "../../../../lib/thumbnail/video-thumbnail.js";

const generateThumbnailWorker = new Worker<DocumentsModelType>(
  "generateThumbnail",
  async (job) => {
    const document = job.data;
    const mimeType = document.mimeType || "";
    const thumbnailKey = `thumbnails/${document.userId}/${document.documentId}.webp`;
    if (mimeType.startsWith("image/")) {
      await generateImageThumbnail(document, thumbnailKey);
    } else if (mimeType.startsWith("video/")) {
      await generateVideoStoryboard(document, thumbnailKey);
    } else {
      console.info(
        `Document ${document._id} is of type ${mimeType}. Thumbnail generation not supported for this type.`,
      );
    }
  },
  {
    connection: {
      host: config.redisHost,
      port: config.redisPort,
    },
  },
);

generateThumbnailWorker.on("completed", (job) => {
  console.info(`Job ${job.id} completed!`);
});

generateThumbnailWorker.on("failed", (job, err) => {
  console.error(err);
  console.error(`Job ${job?.id} failed with error: ${err.message}`);
});
