import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import FileModel from "../../../../db/models/file.model.js";
import { detectMimeTypeFromKey } from "../../../../lib/storage.js";
import { needsDocumentConversion } from "../files.shared.js";
import { enqueueDocumentConversion, enqueueVideoProcessing, mediaProcessingQueue } from "../queues/media-processing.js";

const generateThumbnailWorker = new Worker<{ fileId: string }>(
  "generateThumbnail",
  async (job) => {
    const { fileId } = job.data;
    const file = await FileModel.findById(fileId).lean();
    if (!file) {
      console.info(`File ${fileId} no longer exists. Skipping thumbnail generation.`);
      return;
    }

    let mimeType = file.mimeType || "";
    if (!mimeType && file.bucketKey) {
      mimeType = (await detectMimeTypeFromKey(file.bucketKey)) || "";
      if (mimeType) await FileModel.updateOne({ _id: file._id }, { $set: { mimeType } });
    }

    const target = { kind: "file", fileId } as const;
    if (mimeType.startsWith("image/")) {
      const thumbnailKey = `thumbnails/files/${file._id}.webp`;
      await mediaProcessingQueue.add("image", { type: "image", sourceKey: file.bucketKey, thumbnailKey, target });
    } else if (mimeType.startsWith("video/")) {
      await enqueueVideoProcessing(fileId, file.bucketKey);
    } else if (needsDocumentConversion(mimeType, file.bucketKey)) {
      await enqueueDocumentConversion(fileId, file.bucketKey);
    } else {
      console.info(`File ${file._id} is of type ${mimeType}. Thumbnail generation not supported for this type.`);
    }
  },
  {
    connection: { url: config.redisUrl },
  },
);

generateThumbnailWorker.on("completed", (job) => {
  console.info(`Job ${job.id} completed!`);
});

generateThumbnailWorker.on("failed", (job, err) => {
  console.error(err);
  console.error(`Job ${job?.id} failed with error: ${err.message}`);
});
