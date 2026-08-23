import { PassThrough, type Readable } from "node:stream";
import sharp from "sharp";
import type { FilesModelType } from "../../db/models/file.model.js";
import FileModel from "../../db/models/file.model.js";
import { getFileStream, uploadFileWithStream } from "../storage.js";

export const generateImageThumbnail = async (file: FilesModelType & { _id: unknown }, thumbnailKey: string) => {
  const response = await getFileStream(file.bucketKey || "");
  if (!response.Body) throw new Error(`Failed to retrieve the image for file ${file._id}`);
  const sharpTransform = sharp()
    .rotate()
    .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 });
  const downloadedImageStream = response.Body as Readable;
  const resizedImageStream = new PassThrough();
  downloadedImageStream.pipe(sharpTransform).pipe(resizedImageStream);
  await uploadFileWithStream(thumbnailKey, resizedImageStream, "image/webp");
  await FileModel.updateOne({ _id: file._id }, { $set: { thumbnail: thumbnailKey } });
  return { thumbnailKey, meta: null };
};
