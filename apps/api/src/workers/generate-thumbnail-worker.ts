import { Worker } from "bullmq";
import { PassThrough, type Readable } from "node:stream";
import sharp from "sharp";
import { config } from "../config/index.js";
import type { DocumentsModelType } from "../db/models/documents.model.js";
import { generateSignedUrl, getFileStream, uploadFileWithStream } from "../lib/storage.js";
import DocumentsModel from "../db/models/documents.model.js";
import { spawn } from "node:child_process";
import { getOptimalInterval } from "../lib/global-functions.js";

const generateThumbnailWorker = new Worker<DocumentsModelType>(
  "generateThumbnail",
  async (job) => {
    const document = job.data;
    const mimeType = document.mimeType || "";
    const thumbnailKey = `thumbnails/${document.userId}/${document.documentId}.webp`;
    const spriteKey = `spritesheets/${document.userId}/${document.documentId}.webp`;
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
      const signedUrl = await generateSignedUrl(document.fileUri!);
      const { stdout } = spawn("ffprobe", [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        signedUrl!,
      ]);

      const duration = await new Promise<number>((res) => {
        stdout.on("data", (data) => {
          res(parseFloat(data.toString()));
        });
      });

      const INTERVAL_SECONDS = getOptimalInterval(duration);
      const FRAME_WIDTH = 160;
      const COLUMNS = 5;
      const totalFrames = Math.ceil(duration / INTERVAL_SECONDS);
      const fpsValue = (1 / INTERVAL_SECONDS).toFixed(3);
      const rows = Math.ceil(totalFrames / COLUMNS);
      const spriteSheetFfmpeg = spawn("ffmpeg", [
        "-i",
        signedUrl!,
        "-vf",
        `fps=${fpsValue},scale=${FRAME_WIDTH}:-1,tile=${COLUMNS}x${rows}`,
        "-vframes",
        "1",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "pipe:1",
      ]);

      const thumbnailFfmpeg = spawn("ffmpeg", [
        "-ss",
        (duration / 2).toFixed(0),
        "-i",
        signedUrl!,
        "-vframes",
        "1",
        "-vf",
        "scale=300:-1",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "pipe:1",
      ]);

      const thumbnailSharp = sharp().webp({ quality: 80 });
      const spriteSharp = sharp().webp({ quality: 80 });
      thumbnailSharp.on("error", (err) => console.error("Thumbnail Sharp Error:", err));
      spriteSharp.on("error", (err) => console.error("Sprite Sharp Error:", err));

      await Promise.all([
        uploadFileWithStream(thumbnailKey, thumbnailFfmpeg.stdout.pipe(thumbnailSharp), "image/webp"),
        uploadFileWithStream(spriteKey, spriteSheetFfmpeg.stdout.pipe(spriteSharp), "image/webp"),
        DocumentsModel.updateOne(
          { _id: document._id },
          {
            $set: {
              thumbnail: thumbnailKey,
              meta: {
                spriteUri: spriteKey,
                columns: COLUMNS,
                rows,
                width: FRAME_WIDTH,
                totalFrames,
                interval: INTERVAL_SECONDS,
              },
            },
          },
        ),
      ]);
      return;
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
