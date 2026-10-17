import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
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

const notifyVideoOwners = async (fileId: string, ready: boolean) => {
  const documents = await DocumentsModel.find({ fileId, trashed: { $ne: true } })
    .select("userId name")
    .lean();
  const fileNameByUser = new Map<string, string>();
  for (const document of documents) {
    const userId = document.userId.toString();
    if (!fileNameByUser.has(userId)) fileNameByUser.set(userId, document.name || "Your video");
  }

  for (const [userId, fileName] of fileNameByUser) {
    await notifyUser(
      ready
        ? {
            userId,
            event: "videoReady",
            email: ({ name, email }) => ({ name: "videoReady", to: email, props: { name, fileName } }),
            inApp: { title: "Video ready", message: `${fileName} is ready to stream.`, tone: "success" },
          }
        : {
            userId,
            event: "videoFailed",
            email: ({ name, email }) => ({ name: "videoFailed", to: email, props: { name, fileName } }),
            inApp: {
              title: "Video processing failed",
              message: `${fileName} couldn't be processed. You can retry from the file's menu.`,
              tone: "error",
            },
          },
    );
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
      await notifyVideoOwners(target.fileId, false);
    }
  } else {
    const update = result.meta
      ? { thumbnail: thumbnailKey, meta: result.meta, status: "ready" }
      : { thumbnail: thumbnailKey, status: "ready" };
    await FileModel.updateOne({ _id: target.fileId }, { $set: update });
    await broadcastFileUpdate(target.fileId);
    if (job.type === "video") await notifyVideoOwners(target.fileId, true);
  }

  const file = await FileModel.findById(target.fileId).lean();
  if (file) await enqueueFileEmbedding(file);
};
