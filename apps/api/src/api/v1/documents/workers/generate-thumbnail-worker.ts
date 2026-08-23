import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { detectMimeTypeFromKey, generateSignedUrl } from "../../../../lib/storage.js";
import { generateImageThumbnail } from "../../../../lib/thumbnail/image-thumbnail.js";
import { generateVideoStoryboard } from "../../../../lib/thumbnail/video-thumbnail.js";
import { emitThumbnailGenerated } from "../../../../types/socket.js";

const broadcastThumbnail = async (fileId: string, thumbnailKey: string, meta: Record<string, unknown> | null) => {
  const documents = await DocumentsModel.find({ fileId }).select("documentId userId").lean();
  if (!documents.length) return;

  const thumbnail = await generateSignedUrl(thumbnailKey);
  for (const document of documents) {
    if (!document.documentId) continue;
    const { spriteUris: _sprites, ...publicMeta } = (meta ?? {}) as Record<string, unknown>;
    emitThumbnailGenerated(document.userId.toString(), {
      documentId: document.documentId,
      thumbnail,
      ...(meta
        ? {
            meta: {
              ...publicMeta,
              storyboard: `${config.baseUrl}/api/v1/documents/${document.documentId}/storyboard.vtt`,
            },
          }
        : {}),
    });
  }
};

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
      if (mimeType) {
        await FileModel.updateOne({ _id: file._id }, { $set: { mimeType } });
        file.mimeType = mimeType;
      }
    }

    const thumbnailKey = `thumbnails/files/${file._id}.webp`;
    if (mimeType.startsWith("image/")) {
      const { meta } = await generateImageThumbnail(file, thumbnailKey);
      await broadcastThumbnail(fileId, thumbnailKey, meta);
    } else if (mimeType.startsWith("video/")) {
      const { meta } = await generateVideoStoryboard(file, thumbnailKey);
      await broadcastThumbnail(fileId, thumbnailKey, meta);
    } else {
      console.info(`File ${file._id} is of type ${mimeType}. Thumbnail generation not supported for this type.`);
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
