import { Worker } from "bullmq";
import FileModel from "../../../../db/models/file.model.js";
import { logger } from "../../../../lib/logger.js";
import { detectMimeTypeFromKey } from "../../../../lib/storage.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { enqueueFileEmbedding } from "../embeddings.shared.js";
import { enqueueVideoProcessing, mediaProcessingQueue } from "../queues/media-processing.js";
import { notifyMediaOwners } from "../use-cases/apply-processed-media.js";

const generateThumbnailWorker = new Worker<{ fileId: string }>(
  "generateThumbnail",
  async (job) => {
    const { fileId } = job.data;
    const file = await FileModel.findById(fileId).lean();
    if (!file) {
      logger.info({ fileId }, "File no longer exists, skipping thumbnail generation");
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
      await notifyMediaOwners(fileId, "processing");
    } else {
      logger.info({ fileId: file._id.toString(), mimeType }, "Thumbnail generation not supported for this type");
      await enqueueFileEmbedding({ ...file, mimeType });
    }
  },
  workerConfig(),
);

generateThumbnailWorker.on("completed", (job) => {
  logger.info({ jobId: job.id, fileId: job.data.fileId }, "Thumbnail job completed");
});

generateThumbnailWorker.on("failed", (job, err) => {
  logger.error({ err, jobId: job?.id, fileId: job?.data.fileId }, "Thumbnail job failed");
});
