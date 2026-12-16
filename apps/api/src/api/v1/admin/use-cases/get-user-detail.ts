import { toPlanId } from "../../../../config/plans.js";
import ActivityModel from "../../../../db/models/activity.model.js";
import ChatModel from "../../../../db/models/chat.model.js";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getDailyUsage, getUserLimits } from "../../../../lib/limits/index.js";
import { getSettings } from "../../../../lib/settings/index.js";
import { getUserSessions } from "../../../../redis/auth-session.js";
import { serializeActivityForClient } from "../../activity/activity.serializer.js";
import { serializeSessionForClient } from "../../profile/profile.serializer.js";
import { getStorageUsage } from "../../profile/use-cases/get-storage-usage.js";
import { serializeAdminUser } from "../admin.serializer.js";

export const getUserDetail = async (userId: string) => {
  const user = await UserModel.findById(userId).select("-password").lean();
  if (!user) throw AppError.notFound("User not found");
  const id = user._id.toString();
  const limitSource = { subscription: user.subscription, limitOverrides: user.limitOverrides };

  const [storage, usageToday, sessions, files, folders, connectors, chats, activity] = await Promise.all([
    getStorageUsage({ _id: id, ...limitSource }),
    getDailyUsage(id),
    getUserSessions(id),
    DocumentsModel.countDocuments({ userId: id, type: "file" }),
    DocumentsModel.countDocuments({ userId: id, type: "folder" }),
    ConnectorModel.find({ userId: id }).select("accountEmail status lastSyncedAt createdAt").lean(),
    ChatModel.countDocuments({ userId: id }),
    ActivityModel.find({ userId: id }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);

  return {
    user: serializeAdminUser(user),
    subscription: {
      customerId: user.subscription.customerId,
      subscriptionId: user.subscription.subscriptionId,
      status: user.subscription.status,
      cancelAtPeriodEnd: user.subscription.cancelAtPeriodEnd,
      currentPeriodEnd: user.subscription.currentPeriodEnd,
      card: user.subscription.card,
    },
    planLimits: getSettings().plans[toPlanId(user.subscription.id)].limits,
    limitOverrides: user.limitOverrides ?? {},
    limits: getUserLimits(limitSource),
    usageToday,
    storage,
    counts: { files, folders, chats, driveConnections: connectors.length },
    connectors: connectors.map((connector) => ({
      id: connector._id.toString(),
      accountEmail: connector.accountEmail,
      status: connector.status,
      lastSyncedAt: connector.lastSyncedAt,
    })),
    sessions: sessions.map(serializeSessionForClient).sort((a, b) => b.lastActivityAt - a.lastActivityAt),
    activity: activity.map(serializeActivityForClient),
    tourCompletedAt: user.tourCompletedAt,
  };
};
