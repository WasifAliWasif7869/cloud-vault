import type mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { retryDocumentProcessing } from "../../documents/use-cases/retry-processing.js";

type FileOwnerRow = {
  documentId: string;
  name: string | null;
  size: number;
  mimeType: string | null;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
  owner?: { _id: mongoose.Types.ObjectId; email: string; name: string };
};

const ownerLookup = [
  {
    $lookup: {
      from: UserModel.collection.name,
      localField: "userId",
      foreignField: "_id",
      as: "owner",
      pipeline: [{ $project: { email: 1, name: 1 } }],
    },
  },
  { $set: { owner: { $first: "$owner" } } },
];

const serializeRow = (row: FileOwnerRow) => ({
  documentId: row.documentId,
  name: row.name ?? "Untitled",
  size: row.size,
  mimeType: row.mimeType,
  createdAt: row.createdAt,
  owner: row.owner ? { id: row.owner._id.toString(), email: row.owner.email, name: row.owner.name } : null,
});

export const listFailedFiles = async () => {
  const failed = await FileModel.find({ status: "failed" })
    .select("_id updatedAt")
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean<{ _id: mongoose.Types.ObjectId; updatedAt: Date }[]>();
  if (!failed.length) return [];
  const rows = await DocumentsModel.aggregate<FileOwnerRow & { fileId: mongoose.Types.ObjectId }>([
    { $match: { fileId: { $in: failed.map(({ _id }) => _id) }, type: "file" } },
    { $sort: { createdAt: 1 } },
    { $group: { _id: "$fileId", doc: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$doc" } },
    ...ownerLookup,
  ]);
  const failedAt = new Map(failed.map(({ _id, updatedAt }) => [_id.toString(), updatedAt]));
  return rows
    .map((row) => ({
      ...serializeRow(row),
      fileId: row.fileId.toString(),
      failedAt: failedAt.get(row.fileId.toString()) ?? null,
    }))
    .sort((a, b) => Number(b.failedAt) - Number(a.failedAt));
};

export const retryFailedFile = async (documentId: string, userId: string) => {
  const doc = await DocumentsModel.findOne({ userId, documentId }).select("_id").lean();
  if (!doc) throw AppError.notFound("File not found");
  return retryDocumentProcessing({ userId, documentId });
};

export const listLargestFiles = async () => {
  const rows = await DocumentsModel.aggregate<FileOwnerRow>([
    { $match: { type: "file", source: { $ne: "GoogleDrive" } } },
    { $sort: { size: -1 } },
    { $limit: 50 },
    ...ownerLookup,
  ]);
  return rows.map(serializeRow);
};
