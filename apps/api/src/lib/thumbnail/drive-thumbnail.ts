import { Readable } from "node:stream";
import { mediaProcessingQueue } from "../../api/v1/documents/queues/media-processing.js";
import { uploadFileWithStream } from "../storage.js";

export const uploadDriveThumbnail = async (userId: string, documentId: string, input: Buffer) => {
  const sourceKey = `thumbnails/drive-source/${userId}/${documentId}`;
  await uploadFileWithStream(sourceKey, Readable.from(input));
  await mediaProcessingQueue.add("image", {
    type: "image",
    sourceKey,
    thumbnailKey: `thumbnails/${userId}/${documentId}.webp`,
    target: { kind: "document", userId, documentId },
    deleteSource: true,
  });
};
