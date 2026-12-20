import mongoose from "mongoose";
import { PENDING_UPLOAD_GRACE_PERIOD } from "../../../config/constants.js";
import DocumentsModel from "../../../db/models/documents.model.js";
import FileModel, { type FilesModelType } from "../../../db/models/file.model.js";
import UploadingDocuments from "../../../db/models/uploading-documents.js";
import { AppError } from "../../../lib/app-error.js";
import { formatBytes } from "../../../lib/global-functions.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";
import { getStorageUsage } from "../profile/use-cases/get-storage-usage.js";
import { enqueueEmbeddingDeletion } from "./embeddings.shared.js";

export const UNVERIFIABLE_UPLOAD_MESSAGE = "This upload can't be verified. Cancel it and upload the file again.";

import { type CaptionTrack, removeMediaJobs } from "./queues/media-processing.js";

export type FileIdLike = mongoose.Types.ObjectId | string;

const toObjectId = (fileId: FileIdLike) =>
  fileId instanceof mongoose.Types.ObjectId ? fileId : new mongoose.Types.ObjectId(fileId);

export const fileBucketKeys = (file: FilesModelType) => {
  const keys: string[] = [];
  if (file.bucketKey) keys.push(file.bucketKey);
  if (file.thumbnail) keys.push(file.thumbnail);
  const meta = (file.meta ?? {}) as unknown as Record<string, unknown>;
  if (Array.isArray(meta.spriteUris)) {
    keys.push(...meta.spriteUris.filter((key): key is string => typeof key === "string"));
  }
  const previewKey = filePreviewKey(file);
  if (previewKey) keys.push(previewKey);
  return keys;
};

export const initialFileStatus = (mimeType?: string | null) =>
  mimeType?.startsWith("video/") ? ("processing" as const) : ("ready" as const);

export const fileHlsPrefix = (file: FilesModelType) => {
  const meta = (file.meta ?? {}) as unknown as Record<string, unknown>;
  return typeof meta.hlsPrefix === "string" ? meta.hlsPrefix : null;
};

export const fileCaptions = (file: FilesModelType): CaptionTrack[] => {
  const meta = (file.meta ?? {}) as unknown as Record<string, unknown>;
  if (!Array.isArray(meta.captions)) return [];
  return meta.captions.filter(
    (caption): caption is CaptionTrack => typeof caption?.file === "string" && typeof caption?.label === "string",
  );
};

export const filePreviewKey = (file: FilesModelType) => {
  const meta = (file.meta ?? {}) as unknown as Record<string, unknown>;
  return typeof meta.previewKey === "string" ? meta.previewKey : null;
};

export const purgeFileFromBucket = async (file: FilesModelType & { _id: FileIdLike }) => {
  await removeMediaJobs(String(file._id));
  for (const key of fileBucketKeys(file)) {
    await bucketFileCleaner.add("bucketFileCleaner", { key });
  }
  const prefix = fileHlsPrefix(file);
  if (prefix) await bucketFileCleaner.add("bucketFileCleaner", { prefix });
};

export const findOwnDocumentByHash = async (userId: string, hash: string) => {
  const candidates = await FileModel.find({ hash }).select("_id").lean();
  if (!candidates.length) return null;
  return DocumentsModel.findOne({ userId, fileId: { $in: candidates.map((file) => file._id) } });
};

export const syncFileCounts = async (fileId: FileIdLike) => {
  const [counts] = await DocumentsModel.aggregate<{ refCount: number; userCount: number }>([
    { $match: { fileId: toObjectId(fileId) } },
    { $group: { _id: "$userId", perUser: { $sum: 1 } } },
    { $group: { _id: null, refCount: { $sum: "$perUser" }, userCount: { $sum: 1 } } },
    { $project: { _id: 0, refCount: 1, userCount: 1 } },
  ]);
  const refCount = counts?.refCount ?? 0;
  const userCount = counts?.userCount ?? 0;
  await FileModel.updateOne({ _id: fileId }, { $set: { refCount, userCount } });
  return { refCount, userCount };
};

export const releaseFileReferences = async (fileIds: FileIdLike[]) => {
  const unique = new Map(fileIds.map((fileId) => [String(fileId), fileId]));
  for (const fileId of unique.values()) {
    const { refCount } = await syncFileCounts(fileId);
    if (refCount > 0) continue;

    const file = await FileModel.findById(fileId).lean();
    if (!file) continue;
    await purgeFileFromBucket(file);
    await FileModel.deleteOne({ _id: fileId });
    await enqueueEmbeddingDeletion([fileId]);
  }
};

export const getReservedStorage = async (userId: string, excludeUploadId?: mongoose.Types.ObjectId) => {
  const [pending] = await UploadingDocuments.aggregate<{ bytes: number }>([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        source: "uploaded",
        createdAt: { $gte: new Date(Date.now() - PENDING_UPLOAD_GRACE_PERIOD) },
        ...(excludeUploadId ? { _id: { $ne: excludeUploadId } } : {}),
      },
    },
    { $group: { _id: null, bytes: { $sum: "$size" } } },
    { $project: { _id: 0, bytes: 1 } },
  ]);
  return pending?.bytes ?? 0;
};

export const assertStorageQuota = async ({
  user,
  size,
  excludeUploadId,
}: {
  user: AuthUserType;
  size: number;
  excludeUploadId?: mongoose.Types.ObjectId;
}) => {
  const { used, total } = await getStorageUsage(user);
  const reserved = used + (await getReservedStorage(user._id, excludeUploadId));
  const available = Math.max(total - reserved, 0);

  if (size > available) {
    throw AppError.insufficientStorage(
      `Not enough storage. You need ${formatBytes(size - available)} more to upload this file.`,
    );
  }

  return { used, reserved, available };
};

export const fileNameWithExtension = (name: string | null | undefined, extension: string | null | undefined) => {
  const base = name || "download";
  const ext = extension?.replace(/^\./, "");
  if (!ext || base.toLowerCase().endsWith(`.${ext.toLowerCase()}`)) return base;
  return `${base}.${ext}`;
};
