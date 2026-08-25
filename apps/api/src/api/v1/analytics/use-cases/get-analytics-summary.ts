import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { getStorageUsage } from "../../profile/use-cases/get-storage-usage.js";
import { DEDUPE_BY_BLOB, storedFilesMatch } from "../analytics.shared.js";

const DELTA_WINDOW_DAYS = 30;

type WindowTotals = { files: number; bytes: number };

const changePercent = (current: number, previous: number) => {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

export const getAnalyticsSummary = async (user: AuthUserType) => {
  const userId = new mongoose.Types.ObjectId(user._id);
  const windowMs = DELTA_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const currentStart = new Date(Date.now() - windowMs);
  const previousStart = new Date(Date.now() - windowMs * 2);

  const [storage, counts, windows] = await Promise.all([
    getStorageUsage(user),
    DocumentsModel.aggregate<{ files: number; folders: number; trashedFiles: number }>([
      { $match: { userId, parentId: { $ne: null } } },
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
    ]),
    DocumentsModel.aggregate<{ _id: "current" | "previous" } & WindowTotals>([
      { $match: { ...storedFilesMatch(user._id), createdAt: { $gte: previousStart } } },
      DEDUPE_BY_BLOB,
      {
        $group: {
          _id: { $cond: [{ $gte: ["$firstSeenAt", currentStart] }, "current", "previous"] },
          files: { $sum: "$documents" },
          bytes: { $sum: "$size" },
        },
      },
    ]),
  ]);

  const emptyWindow: WindowTotals = { files: 0, bytes: 0 };
  const current = windows.find((entry) => entry._id === "current") ?? emptyWindow;
  const previous = windows.find((entry) => entry._id === "previous") ?? emptyWindow;
  const totals = counts[0] ?? { files: 0, folders: 0, trashedFiles: 0 };

  const percentUsed = storage.total > 0 ? Number(((storage.used / storage.total) * 100).toFixed(1)) : 0;
  const dailyGrowth = current.bytes / DELTA_WINDOW_DAYS;
  const daysUntilFull = dailyGrowth > 0 ? Math.round(storage.available / dailyGrowth) : null;

  return {
    totals,
    quota: { ...storage, percentUsed, daysUntilFull },
    deltas: {
      windowDays: DELTA_WINDOW_DAYS,
      files: {
        current: current.files,
        previous: previous.files,
        changePercent: changePercent(current.files, previous.files),
      },
      bytes: {
        current: current.bytes,
        previous: previous.bytes,
        changePercent: changePercent(current.bytes, previous.bytes),
      },
    },
  };
};
