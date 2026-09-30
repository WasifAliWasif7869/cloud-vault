import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { bucketFileCleaner } from "../../../../queues/bucket-file-cleaner.js";
import { emitDocumentsUpdated } from "../../../../types/socket.js";
import { serializeDocumentForClient } from "../documents.serializer.js";
import { enqueueFileEmbedding } from "../embeddings.shared.js";
import type { MediaProcessedJob } from "../queues/media-processing.js";

export const broadcastFileUpdate = async (fileId: string) => {
  const documents = await DocumentsModel.find({ fileId }).lean();
  const byUser = new Map<string, typeof documents>();
  for (const document of documents) {
    const userId = document.userId.toString();
    byUser.set(userId, [...(byUser.get(userId) ?? []), document]);
  }
  for (const [userId, userDocuments] of byUser) {
    const serialized = await Promise.all(userDocuments.map((doc) => serializeDocumentForClient(doc)));
    emitDocumentsUpdated(userId, serialized);
  }
};

export const applyProcessedMedia = async (job: MediaProcessedJob) => {
  if (job.deleteSource) await bucketFileCleaner.add("bucketFileCleaner", { key: job.sourceKey });

  const { target, thumbnailKey, result } = job;
  if (!result.ok) console.error(`Media processing failed for ${job.sourceKey}: ${result.error}`);

  if (target.kind === "document") {
    if (!result.ok) return;
    await DocumentsModel.updateOne(
      { userId: target.userId, documentId: target.documentId },
      { $set: { thumbnail: thumbnailKey } },
    );
    return;
  }

  if (!result.ok) {
    if (job.type !== "image") {
      await FileModel.updateOne({ _id: target.fileId }, { $set: { status: "failed" } });
      await broadcastFileUpdate(target.fileId);
    }
    return;
  }

  const update = result.meta
    ? { thumbnail: thumbnailKey, meta: result.meta, status: "ready" }
    : { thumbnail: thumbnailKey, status: "ready" };
  await FileModel.updateOne({ _id: target.fileId }, { $set: update });
  await broadcastFileUpdate(target.fileId);

  if (job.type === "document") {
    const file = await FileModel.findById(target.fileId).lean();
    if (file) await enqueueFileEmbedding(file);
  }
};
