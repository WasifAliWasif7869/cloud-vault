import { Readable } from "node:stream";
import sharp from "sharp";
import { uploadFileWithStream } from "../storage.js";

export const uploadDriveThumbnail = async (userId: string, documentId: string, input: Buffer) => {
  const thumbnailKey = `thumbnails/${userId}/${documentId}.webp`;
  const buffer = await sharp(input)
    .rotate()
    .resize({ width: 300, height: 300, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  await uploadFileWithStream(thumbnailKey, Readable.from(buffer), "image/webp");
  return thumbnailKey;
};
