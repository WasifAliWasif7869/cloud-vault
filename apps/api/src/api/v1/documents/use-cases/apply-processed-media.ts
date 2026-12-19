import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import { logger } from "../../../../lib/logger.js";
import { notifyUser } from "../../../../lib/notifications/notify-user.js";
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

type MediaStage = "processing" | "ready" | "failed";

const mediaInbox = (stage: MediaStage, fileName: string) => {
  if (stage === "processing") {
    return {
      title: "Processing video",
      message: `${fileName} is being prepared for streaming.`,
      tone: "info" as const,
    };
  }
  if (stage === "ready") {
    return { title: "Video ready", message: `${fileName} is ready to stream.`, tone: "success" as const };
  }
  return {
    title: "Video processing failed",
    message: `${fileName} couldn't be processed. Retry to try again.`,
    tone: "error" as const,
  };
};

export const notifyMediaOwners = async (fileId: string, stage: MediaStage) => {
  const documents = await DocumentsModel.find({ fileId, trashed: { $ne: true } })
    .select("userId documentId name mimeType")
    .lean();
  const documentByUser = new Map<string, (typeof documents)[number]>();
  for (const document of documents) {
    const userId = document.userId.toString();
    if (!documentByUser.has(userId)) documentByUser.set(userId, document);
  }

  for (const [userId, document] of documentByUser) {
    const fileName = document.name || "Your video";
    const inApp = {
      ...mediaInbox(stage, fileName),
      key: `media:${fileId}`,
      documentId: document.documentId ?? null,
      fileName,
      mimeType: document.mimeType ?? null,
      status: stage,
      action: stage === "failed" ? ("retryProcessing" as const) : null,
    };
    await notifyUser(
      stage === "failed"
        ? {
            userId,
            event: "videoFailed",
            email: ({ name, email }) => ({ name: "videoFailed", to: email, props: { name, fileName } }),
            inApp,
          }
        : {
            userId,
            event: "videoReady",
            email:
              stage === "ready"
                ? ({ name, email }) => ({ name: "videoReady", to: email, props: { name, fileName } })
                : undefined,
            inApp,
          },
    );
  }
};

export const applyProcessedMedia = async (job: MediaProcessedJob) => {
  if (job.deleteSource) await bucketFileCleaner.add("bucketFileCleaner", { key: job.sourceKey });

  const { target, thumbnailKey, result } = job;
  if (!result.ok) logger.error({ sourceKey: job.sourceKey, error: result.error }, "Media processing failed");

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
      await notifyMediaOwners(target.fileId, "failed");
    }
  } else {
    const update = result.meta
      ? { thumbnail: thumbnailKey, meta: result.meta, status: "ready" }
      : { thumbnail: thumbnailKey, status: "ready" };
    await FileModel.updateOne({ _id: target.fileId }, { $set: update });
    await broadcastFileUpdate(target.fileId);
    if (job.type === "video") await notifyMediaOwners(target.fileId, "ready");
  }

  const file = await FileModel.findById(target.fileId).lean();
  if (file) await enqueueFileEmbedding(file);
};
