import { PAID_PLAN_IDS } from "@cloudvault/settings";
import ChatModel from "../../../../db/models/chat.model.js";
import ConnectorModel from "../../../../db/models/connector.model.js";
import DocumentsModel from "../../../../db/models/documents.model.js";
import FileModel from "../../../../db/models/file.model.js";
import UserModel from "../../../../db/models/user.model.js";
import { getSettings } from "../../../../lib/settings/index.js";
import { ADMIN_QUEUES, getAdminQueue } from "../admin.shared.js";

const DAY = 24 * 60 * 60 * 1000;
const ACTIVE_STATUSES = ["active", "trialing"];

const countQueueHealth = async () => {
  const counts = await Promise.all(
    ADMIN_QUEUES.map(({ name }) => getAdminQueue(name).getJobCounts("active", "waiting", "delayed", "failed")),
  );
  const health = { active: 0, waiting: 0, failed: 0 };
  for (const count of counts) {
    health.active += count.active ?? 0;
    health.waiting += (count.waiting ?? 0) + (count.delayed ?? 0);
    health.failed += count.failed ?? 0;
  }
  return health;
};

export const getOverview = async () => {
  const now = Date.now();
  const since30 = new Date(now - 30 * DAY);
  const [
    totalUsers,
    newUsers7,
    newUsers30,
    suspendedUsers,
    admins,
    planCounts,
    physicalStorage,
    userFiles,
    failedFiles,
    processingFiles,
    driveConnections,
    chats,
    signups,
    queues,
  ] = await Promise.all([
    UserModel.countDocuments(),
    UserModel.countDocuments({ createdAt: { $gte: new Date(now - 7 * DAY) } }),
    UserModel.countDocuments({ createdAt: { $gte: since30 } }),
    UserModel.countDocuments({ suspendedAt: { $ne: null } }),
    UserModel.countDocuments({ role: "admin" }),
    UserModel.aggregate<{ _id: string; users: number; paying: number }>([
      {
        $group: {
          _id: "$subscription.id",
          users: { $sum: 1 },
          paying: { $sum: { $cond: [{ $in: ["$subscription.status", ACTIVE_STATUSES] }, 1, 0] } },
        },
      },
    ]),
    FileModel.aggregate<{ bytes: number; count: number }>([
      { $match: { refCount: { $gt: 0 } } },
      { $group: { _id: null, bytes: { $sum: "$size" }, count: { $sum: 1 } } },
    ]),
    DocumentsModel.aggregate<{ bytes: number; count: number }>([
      { $match: { type: "file", source: { $ne: "GoogleDrive" } } },
      { $group: { _id: null, bytes: { $sum: "$size" }, count: { $sum: 1 } } },
    ]),
    FileModel.countDocuments({ status: "failed" }),
    FileModel.countDocuments({ status: "processing" }),
    ConnectorModel.countDocuments(),
    ChatModel.countDocuments(),
    UserModel.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: since30 } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    countQueueHealth(),
  ]);

  const { plans } = getSettings();
  const planBreakdown = (["free", ...PAID_PLAN_IDS] as const).map((id) => {
    const counts = planCounts.find((entry) => entry._id === id);
    return { id, name: plans[id].name, users: counts?.users ?? 0, paying: id === "free" ? 0 : (counts?.paying ?? 0) };
  });
  const monthlyRevenue = planBreakdown.reduce((total, plan) => total + plan.paying * plans[plan.id].price, 0);

  const signupsByDay = Array.from({ length: 30 }, (_, index) => {
    const day = new Date(now - (29 - index) * DAY).toISOString().slice(0, 10);
    return { day, count: signups.find((entry) => entry._id === day)?.count ?? 0 };
  });

  return {
    users: { total: totalUsers, new7d: newUsers7, new30d: newUsers30, suspended: suspendedUsers, admins },
    plans: planBreakdown,
    revenue: { monthly: monthlyRevenue, paying: planBreakdown.reduce((total, plan) => total + plan.paying, 0) },
    storage: {
      physicalBytes: physicalStorage[0]?.bytes ?? 0,
      physicalFiles: physicalStorage[0]?.count ?? 0,
      userBytes: userFiles[0]?.bytes ?? 0,
      userFiles: userFiles[0]?.count ?? 0,
    },
    processing: { failed: failedFiles, inProgress: processingFiles },
    driveConnections,
    chats,
    queues,
    signupsByDay,
  };
};
