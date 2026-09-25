import { config } from "../../../../config/index.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { generateSignedUrl } from "../../../../lib/storage.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitThumbnailGenerated } from "../../../../types/socket.js";
import type { MediaProcessedJob, StoryboardMeta } from "../queues/media-processing.js";

const broadcastThumbnail = async (fileId: string, thumbnailKey: string, meta: StoryboardMeta | null) => {
  const documents = await DocumentsModel.find({ fileId }).select("documentId userId").lean();
  if (!documents.length) return;

  const thumbnail = await generateSignedUrl(thumbnailKey);
  for (const document of documents) {
    if (!document.documentId) continue;
    const { spriteUris: _sprites, ...publicMeta } = meta ?? ({} as Partial<StoryboardMeta>);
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

export const applyProcessedMedia = async (job: MediaProcessedJob) => {
  if (job.deleteSource) await bucketFileCleaner.add("bucketFileCleaner", { key: job.sourceKey });

  if (!job.result.ok) {
    console.error(`Media processing failed for ${job.sourceKey}: ${job.result.error}`);
    return;
  }

  const { meta } = job.result;
  const { target, thumbnailKey } = job;
  if (target.kind === "document") {
    await DocumentsModel.updateOne(
      { userId: target.userId, documentId: target.documentId },
      { $set: { thumbnail: thumbnailKey } },
    );
    return;
  }

  await FileModel.updateOne({ _id: target.fileId }, { $set: { thumbnail: thumbnailKey, ...(meta ? { meta } : {}) } });
  await broadcastThumbnail(target.fileId, thumbnailKey, meta);
};
