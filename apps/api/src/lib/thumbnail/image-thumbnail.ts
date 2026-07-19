import { PassThrough, type Readable } from "node:stream";
import sharp from "sharp";
import type { DocumentsModelType } from "../../db/models/documents.model.js";
import DocumentsModel from "../../db/models/documents.model.js";
import { emitThumbnailGenerated } from "../../types/socket.js";
import { generateSignedUrl, getFileStream, uploadFileWithStream } from "../storage.js";

export const generateImageThumbnail = async (document: DocumentsModelType, thumbnailKey: string) => {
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
  if (document.documentId) {
    const thumbnail = await generateSignedUrl(thumbnailKey);
    emitThumbnailGenerated(document.userId.toString(), { documentId: document.documentId, thumbnail });
  }
};
