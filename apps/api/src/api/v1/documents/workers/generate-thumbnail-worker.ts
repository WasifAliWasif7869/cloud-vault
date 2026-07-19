import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import DocumentsModel, { type DocumentsModelType } from "../../../../db/models/documents.model.js";
import { detectMimeTypeFromKey } from "../../../../lib/storage.js";
import { generateImageThumbnail } from "../../../../lib/thumbnail/image-thumbnail.js";
import { generateVideoStoryboard } from "../../../../lib/thumbnail/video-thumbnail.js";

const generateThumbnailWorker = new Worker<DocumentsModelType>(
  "generateThumbnail",
  async (job) => {
    const document = job.data;
    let mimeType = document.mimeType || "";
    if (!mimeType && document.fileUri) {
      mimeType = (await detectMimeTypeFromKey(document.fileUri)) || "";
      if (mimeType) {
        await DocumentsModel.updateOne({ _id: document._id }, { $set: { mimeType } });
        document.mimeType = mimeType;
      }
    }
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
