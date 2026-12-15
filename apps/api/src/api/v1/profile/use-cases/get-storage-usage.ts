import mongoose from "mongoose";
import DocumentsModel from "../../../../db/models/documents.model.js";

type StorageUsageAggregation = { used: number };

export const getStorageUsage = async (user: Pick<AuthUserType, "_id" | "subscription">) => {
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

  const total = user.subscription.totalStorageBytes;
  const used = usage?.used ?? 0;

  return { used, total, available: Math.max(total - used, 0) };
};
