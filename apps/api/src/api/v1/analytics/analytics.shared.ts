import mongoose from "mongoose";
import DocumentsModel from "../../../db/models/documents.model.js";

export const FILE_CATEGORIES = ["image", "video", "audio", "document", "archive", "other"] as const;
export type FileCategory = (typeof FILE_CATEGORIES)[number];

const CATEGORY_PATTERNS: [Exclude<FileCategory, "other">, RegExp][] = [
  ["image", /^image\//i],
  ["video", /^video\//i],
  ["audio", /^audio\//i],
  ["archive", /zip|rar|7z|tar|gzip|compressed/i],
  ["document", /^text\/|pdf|word|excel|powerpoint|spreadsheet|presentation|document|csv|json|xml/i],
];

export const categorizeMimeType = (mimeType: string | null): FileCategory => {
  if (!mimeType) return "other";
  const match = CATEGORY_PATTERNS.find(([, pattern]) => pattern.test(mimeType));
  return match ? match[0] : "other";
};

/**
 * Only documents backed by a stored blob occupy the user's quota. Google Drive
 * documents live in Google's storage and carry no fileId, so they never match.
 */
export const storedFilesMatch = (userId: string) => ({
  userId: new mongoose.Types.ObjectId(userId),
  type: "file",
  fileId: { $ne: null },
  source: { $ne: "GoogleDrive" },
});

/** Collapses documents that share a blob so deduplicated bytes are counted once. */
export const DEDUPE_BY_BLOB = {
  $group: {
    _id: "$fileId",
    size: { $max: "$size" },
    mimeType: { $first: "$mimeType" },
    fileExtension: { $first: "$fileExtension" },
    documents: { $sum: 1 },
    firstSeenAt: { $min: "$createdAt" },
  },
};

export const countUserDocuments = async (userId: string) => {
  const [totals] = await DocumentsModel.aggregate<{ files: number; folders: number; trashedFiles: number }>([
    { $match: { userId: new mongoose.Types.ObjectId(userId), parentId: { $ne: null } } },
    {
      $group: {
        _id: null,
        files: { $sum: { $cond: [{ $eq: ["$type", "file"] }, 1, 0] } },
        folders: { $sum: { $cond: [{ $eq: ["$type", "folder"] }, 1, 0] } },
        trashedFiles: {
          $sum: { $cond: [{ $and: [{ $eq: ["$type", "file"] }, { $eq: ["$trashed", true] }] }, 1, 0] },
        },
      },
    },
    { $project: { _id: 0, files: 1, folders: 1, trashedFiles: 1 } },
  ]);
  return totals ?? { files: 0, folders: 0, trashedFiles: 0 };
};
