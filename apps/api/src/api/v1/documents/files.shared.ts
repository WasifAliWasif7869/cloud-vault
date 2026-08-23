import mongoose from "mongoose";
import DocumentsModel from "../../../db/models/documents.model.js";
import FileModel, { type FilesModelType } from "../../../db/models/file.model.js";
import { bucketFileCleaner } from "../../../queues/bucket-file-cleaner.js";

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
  return keys;
};

export const purgeFileFromBucket = async (file: FilesModelType) => {
  for (const key of fileBucketKeys(file)) {
    await bucketFileCleaner.add("bucketFileCleaner", { key });
  }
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
  }
};
