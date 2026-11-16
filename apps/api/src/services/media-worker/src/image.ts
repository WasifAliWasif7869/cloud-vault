import { PassThrough } from "node:stream";
import sharp from "sharp";
import { getFileStream, uploadFileWithStream } from "./storage.ts";

export const generateImageThumbnail = async (sourceKey: string, thumbnailKey: string) => {
  const sourceStream = await getFileStream(sourceKey);
  const sharpTransform = sharp()
    .rotate()
    .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 });
  const resizedImageStream = new PassThrough();
  sourceStream.on("error", (error) => resizedImageStream.destroy(error));
  sharpTransform.on("error", (error) => resizedImageStream.destroy(error));
  sourceStream.pipe(sharpTransform).pipe(resizedImageStream);
  await uploadFileWithStream(thumbnailKey, resizedImageStream, "image/webp");
};
