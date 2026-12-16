import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { getUserLimits } from "../../../../lib/limits/index.js";

type StorageUsageAggregation = { used: number };

export const getStorageUsage = async (user: Pick<AuthUserType, "_id" | "subscription" | "limitOverrides">) => {
  const [usage] = await DocumentsModel.aggregate<StorageUsageAggregation>([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(user._id),
        fileId: { $ne: null },
        source: { $ne: "GoogleDrive" },
      },
    },
    { $group: { _id: "$fileId", size: { $max: "$size" } } },
    { $group: { _id: null, used: { $sum: "$size" } } },
    { $project: { _id: 0, used: 1 } },
  ]);

  const total = getUserLimits(user).storageBytes;
  const used = usage?.used ?? 0;

  return { used, total, available: Math.max(total - used, 0) };
};
