import DocumentsModel from "../../../../db/models/documents.model.js";
import { categorizeMimeType, DEDUPE_BY_BLOB, FILE_CATEGORIES, storedFilesMatch } from "../analytics.shared.js";

const TOP_EXTENSIONS = 8;
const LARGEST_FILES = 10;

type BlobGroup = { _id: string | null; bytes: number; files: number };

export const getStorageBreakdown = async (user: AuthUserType) => {
  const match = storedFilesMatch(user._id);

  const [byMimeType, byExtension, largestFiles, dedup, trash, media] = await Promise.all([
    DocumentsModel.aggregate<BlobGroup>([
      { $match: match },
      DEDUPE_BY_BLOB,
      { $group: { _id: "$mimeType", bytes: { $sum: "$size" }, files: { $sum: "$documents" } } },
    ]),
    DocumentsModel.aggregate<BlobGroup>([
      { $match: match },
      DEDUPE_BY_BLOB,
      {
        $group: {
          _id: { $toLower: { $ifNull: ["$fileExtension", "unknown"] } },
          bytes: { $sum: "$size" },
          files: { $sum: "$documents" },
        },
      },
      { $sort: { bytes: -1 } },
      { $limit: TOP_EXTENSIONS },
    ]),
    DocumentsModel.aggregate<{ documentId: string; name: string; size: number; mimeType: string; createdAt: Date }>([
      { $match: match },
      { $sort: { size: -1 } },
      { $limit: LARGEST_FILES },
      { $project: { _id: 0, documentId: 1, name: 1, size: 1, mimeType: 1, createdAt: 1, trashed: 1 } },
    ]),
    DocumentsModel.aggregate<{ groups: number; savedBytes: number }>([
      { $match: match },
      DEDUPE_BY_BLOB,
      { $match: { documents: { $gt: 1 } } },
      {
        $group: {
          _id: null,
          groups: { $sum: 1 },
          savedBytes: { $sum: { $multiply: [{ $subtract: ["$documents", 1] }, "$size"] } },
        },
      },
      { $project: { _id: 0, groups: 1, savedBytes: 1 } },
    ]),
    DocumentsModel.aggregate<{ files: number; bytes: number }>([
      { $match: { ...match, trashed: true } },
      DEDUPE_BY_BLOB,
      { $group: { _id: null, files: { $sum: "$documents" }, bytes: { $sum: "$size" } } },
      { $project: { _id: 0, files: 1, bytes: 1 } },
    ]),
    DocumentsModel.aggregate<{ files: number; durationSeconds: number }>([
      { $match: { ...match, "meta.duration": { $gt: 0 } } },
      { $group: { _id: null, files: { $sum: 1 }, durationSeconds: { $sum: "$meta.duration" } } },
      { $project: { _id: 0, files: 1, durationSeconds: 1 } },
    ]),
  ]);

  const categoryTotals = new Map(FILE_CATEGORIES.map((category) => [category, { bytes: 0, files: 0 }]));
  for (const entry of byMimeType) {
    const bucket = categoryTotals.get(categorizeMimeType(entry._id));
    if (!bucket) continue;
    bucket.bytes += entry.bytes;
    bucket.files += entry.files;
  }

  return {
    byCategory: FILE_CATEGORIES.map((category) => ({ category, ...categoryTotals.get(category)! })).filter(
      (entry) => entry.files > 0,
    ),
    byExtension: byExtension.map((entry) => ({
      extension: entry._id ?? "unknown",
      bytes: entry.bytes,
      files: entry.files,
    })),
    largestFiles,
    dedup: dedup[0] ?? { groups: 0, savedBytes: 0 },
    trash: trash[0] ?? { files: 0, bytes: 0 },
    media: media[0] ?? { files: 0, durationSeconds: 0 },
  };
};
