import DocumentsModel from "../../../../db/models/documents.model.js";
import { getStorageUsage } from "../../profile/use-cases/get-storage-usage.js";
import { countUserDocuments, DEDUPE_BY_BLOB, storedFilesMatch } from "../analytics.shared.js";

const DELTA_WINDOW_DAYS = 30;

type WindowTotals = { files: number; bytes: number };

const changePercent = (current: number, previous: number) => {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

export const getAnalyticsSummary = async (user: AuthUserType) => {
  const windowMs = DELTA_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const currentStart = new Date(Date.now() - windowMs);
  const previousStart = new Date(Date.now() - windowMs * 2);

  const [storage, totals, windows] = await Promise.all([
    getStorageUsage(user),
    countUserDocuments(user._id),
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
