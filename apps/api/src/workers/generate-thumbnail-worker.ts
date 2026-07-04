import { Worker } from "bullmq";
import { PassThrough, type Readable } from "node:stream";
import sharp from "sharp";
import { config } from "../config/index.js";
import type { DocumentsModelType } from "../db/models/documents.model.js";
import { getFileStream, uploadFileWithStream } from "../lib/storage.js";
import DocumentsModel from "../db/models/documents.model.js";

const generateThumbnailWorker = new Worker<DocumentsModelType>(
  "generateThumbnail",
  async (job) => {
    const document = job.data;
    const mimeType = document.mimeType || "";
    const thumbnailKey = `thumbnails/${document.userId}/${document.documentId}.webp`;
    if (mimeType.startsWith("image/")) {
      const response = await getFileStream(document.fileUri || "");
      if (!response.Body) throw new Error(`Failed to retrieve the image for document ${document._id}`);
      const sharpTransform = sharp()
        .rotate()
        .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 });
      const downloadedImageStream = response.Body as Readable;
      const resizedImageStream = new PassThrough();

      downloadedImageStream.pipe(sharpTransform).pipe(resizedImageStream);

      await uploadFileWithStream(thumbnailKey, resizedImageStream, "image/webp");

      await DocumentsModel.updateOne({ _id: document._id }, { $set: { thumbnail: thumbnailKey } });
      return;
    } else if (mimeType.startsWith("video/")) {
      console.log(`Document ${document._id} is a video. Generating thumbnail...`);
      return;
    } else {
      console.log(`Document ${document._id} is of type ${mimeType}. Thumbnail generation not supported for this type.`);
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
  console.log(`Job ${job.id} completed!`);
});

generateThumbnailWorker.on("failed", (job, err) => {
  console.error(err);
  console.error(`Job ${job?.id} failed with error: ${err.message}`);
});
