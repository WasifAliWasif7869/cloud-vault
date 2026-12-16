import type { SettingsSection } from "@cloudvault/settings";
import type { Request, Response } from "express";
import { clearAdminSessionVerification } from "../../../redis/admin-session.js";
import type {
  BroadcastParams,
  ListAuditLogParams,
  ListJobsParams,
  ListUsersParams,
  SuspendUserParams,
  UpdateSettingsParams,
  UpdateUserParams,
  VerifyAdminCodeParams,
} from "./admin.schema.js";
import { queueNameSchema } from "./admin.schema.js";
import { ADMIN_QUEUES, type AdminQueueName, recordAdminAction } from "./admin.shared.js";
import { listFailedFiles, listLargestFiles, retryFailedFile } from "./use-cases/admin-files.js";
import {
  listQueueJobs,
  listQueues,
  removeQueueJob,
  retryAllFailedJobs,
  retryQueueJob,
  setQueuePaused,
} from "./use-cases/admin-queues.js";
import { getAdminSession, sendAdminCode, verifyAdminCode } from "./use-cases/admin-session.js";
import { getAdminSettings, updateSettingsSection } from "./use-cases/admin-settings.js";
import { getOverview } from "./use-cases/get-overview.js";
import { getUserDetail } from "./use-cases/get-user-detail.js";
import { listAuditLog } from "./use-cases/list-audit-log.js";
import { listUsers } from "./use-cases/list-users.js";
import {
  deleteUser,
  resetUserUsage,
  signOutUser,
  suspendUser,
  unsuspendUser,
  updateUser,
} from "./use-cases/manage-user.js";
import { sendBroadcast } from "./use-cases/send-broadcast.js";

const param = (req: Request, name: string) => req.params[name] as string;
const queueParam = (req: Request) => queueNameSchema.parse(req.params.queue) as AdminQueueName;
const queueLabel = (name: AdminQueueName) => ADMIN_QUEUES.find((queue) => queue.name === name)?.label ?? name;

export const getMyAdminSession = async (req: Request, res: Response) => {
  const session = await getAdminSession(req.user, req.sessionId);
  return res.ok({ message: "Admin Session Fetched", ...session });
};

export const sendMyAdminCode = async (req: Request, res: Response) => {
  await sendAdminCode(req.user);
  return res.ok({ message: `We sent a code to ${req.user.email}` });
};

export const verifyMyAdminCode = async (req: Request, res: Response) => {
  const { code } = req.body as VerifyAdminCodeParams;
  await verifyAdminCode(req.user, req.sessionId, code);
  await recordAdminAction(req, {
    action: "admin.verified",
    targetType: "session",
    targetId: req.user._id,
    targetLabel: req.user.email,
    summary: "Signed in to the admin portal",
  });
  return res.ok({ message: "Verified" });
};

export const lockMyAdminSession = async (req: Request, res: Response) => {
  await clearAdminSessionVerification(req.sessionId);
  return res.ok({ message: "Admin session locked" });
};

export const getAdminOverview = async (_req: Request, res: Response) => {
  const overview = await getOverview();
  return res.ok({ message: "Overview Fetched", overview });
};

export const getAdminUsers = async (req: Request, res: Response) => {
  const result = await listUsers(req.body as ListUsersParams);
  return res.ok({ message: "Users Fetched", ...result });
};

export const getAdminUser = async (req: Request, res: Response) => {
  const detail = await getUserDetail(param(req, "userId"));
  return res.ok({ message: "User Fetched", ...detail });
};

export const patchAdminUser = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { user, changes } = await updateUser(req.user._id, userId, req.body as UpdateUserParams);
  if (Object.keys(changes).length) {
    const parts = [
      changes.role ? `role to ${String(changes.role)}` : null,
      changes.limitOverrides ? "custom limits" : null,
    ].filter(Boolean);
    await recordAdminAction(req, {
      action: "user.updated",
      targetType: "user",
      targetId: userId,
      targetLabel: user.email,
      summary: `Changed ${parts.join(" and ")}`,
      details: { before: { role: user.role ?? "user", limitOverrides: user.limitOverrides ?? {} }, after: changes },
    });
  }
  return res.ok({ message: "User updated" });
};

export const suspendAdminUser = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { reason } = req.body as SuspendUserParams;
  const { user, sessions } = await suspendUser(req.user._id, userId, reason);
  await recordAdminAction(req, {
    action: "user.suspended",
    targetType: "user",
    targetId: userId,
    targetLabel: user.email,
    summary: `Suspended the account: ${reason}`,
    details: { reason, signedOutSessions: sessions },
  });
  return res.ok({ message: "Account suspended" });
};

export const unsuspendAdminUser = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { user } = await unsuspendUser(userId);
  await recordAdminAction(req, {
    action: "user.unsuspended",
    targetType: "user",
    targetId: userId,
    targetLabel: user.email,
    summary: "Restored the account",
  });
  return res.ok({ message: "Account restored" });
};

export const signOutAdminUser = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { user, sessions } = await signOutUser(req.user._id, userId);
  await recordAdminAction(req, {
    action: "user.signed_out",
    targetType: "user",
    targetId: userId,
    targetLabel: user.email,
    summary: `Signed out ${sessions} ${sessions === 1 ? "device" : "devices"}`,
  });
  return res.ok({ message: `Signed out ${sessions} ${sessions === 1 ? "device" : "devices"}` });
};

export const resetAdminUserUsage = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { user } = await resetUserUsage(userId);
  await recordAdminAction(req, {
    action: "user.usage_reset",
    targetType: "user",
    targetId: userId,
    targetLabel: user.email,
    summary: "Reset today's usage",
  });
  return res.ok({ message: "Today's usage was reset" });
};

export const deleteAdminUser = async (req: Request, res: Response) => {
  const userId = param(req, "userId");
  const { user } = await deleteUser(req.user._id, userId);
  await recordAdminAction(req, {
    action: "user.deleted",
    targetType: "user",
    targetId: userId,
    targetLabel: user.email,
    summary: "Deleted the account and all its data",
  });
  return res.ok({ message: "Account deleted" });
};

export const getAdminAppSettings = async (_req: Request, res: Response) => {
  const settings = await getAdminSettings();
  return res.ok({ message: "Settings Fetched", ...settings });
};

export const putAdminAppSettings = async (req: Request, res: Response) => {
  const { section, value } = req.body as UpdateSettingsParams;
  const { changes, version } = await updateSettingsSection(req.user._id, section as SettingsSection, value);
  if (changes.length) {
    await recordAdminAction(req, {
      action: "settings.updated",
      targetType: "settings",
      targetId: section,
      targetLabel: section,
      summary: `Changed ${changes.length} ${changes.length === 1 ? "setting" : "settings"} in ${section}`,
      details: { changes: changes.slice(0, 50) },
    });
  }
  return res.ok({ message: changes.length ? "Settings saved" : "Nothing changed", version, changes });
};

export const getAdminQueues = async (_req: Request, res: Response) => {
  const queues = await listQueues();
  return res.ok({ message: "Queues Fetched", queues });
};

export const getAdminQueueJobs = async (req: Request, res: Response) => {
  const result = await listQueueJobs(queueParam(req), req.body as ListJobsParams);
  return res.ok({ message: "Jobs Fetched", ...result });
};

export const retryAdminQueueJob = async (req: Request, res: Response) => {
  const queue = queueParam(req);
  const jobId = param(req, "jobId");
  await retryQueueJob(queue, jobId);
  await recordAdminAction(req, {
    action: "queue.job_retried",
    targetType: "queue",
    targetId: queue,
    targetLabel: queueLabel(queue),
    summary: `Retried job ${jobId}`,
  });
  return res.ok({ message: "Job queued again" });
};

export const removeAdminQueueJob = async (req: Request, res: Response) => {
  const queue = queueParam(req);
  const jobId = param(req, "jobId");
  await removeQueueJob(queue, jobId);
  await recordAdminAction(req, {
    action: "queue.job_removed",
    targetType: "queue",
    targetId: queue,
    targetLabel: queueLabel(queue),
    summary: `Removed job ${jobId}`,
  });
  return res.ok({ message: "Job removed" });
};

export const retryAdminQueueFailed = async (req: Request, res: Response) => {
  const queue = queueParam(req);
  const count = await retryAllFailedJobs(queue);
  await recordAdminAction(req, {
    action: "queue.failed_retried",
    targetType: "queue",
    targetId: queue,
    targetLabel: queueLabel(queue),
    summary: `Retried ${count} failed ${count === 1 ? "job" : "jobs"}`,
  });
  return res.ok({ message: `Retrying ${count} failed ${count === 1 ? "job" : "jobs"}`, count });
};

export const pauseAdminQueue = async (req: Request, res: Response) => {
  const queue = queueParam(req);
  const paused = Boolean((req.body as { paused?: boolean }).paused);
  await setQueuePaused(queue, paused);
  await recordAdminAction(req, {
    action: paused ? "queue.paused" : "queue.resumed",
    targetType: "queue",
    targetId: queue,
    targetLabel: queueLabel(queue),
    summary: paused ? "Paused the queue" : "Resumed the queue",
  });
  return res.ok({ message: paused ? "Queue paused" : "Queue resumed" });
};

export const getAdminFailedFiles = async (_req: Request, res: Response) => {
  const files = await listFailedFiles();
  return res.ok({ message: "Failed Files Fetched", files });
};

export const getAdminLargestFiles = async (_req: Request, res: Response) => {
  const files = await listLargestFiles();
  return res.ok({ message: "Largest Files Fetched", files });
};

export const retryAdminFile = async (req: Request, res: Response) => {
  const { documentId, userId } = req.body as { documentId: string; userId: string };
  await retryFailedFile(documentId, userId);
  await recordAdminAction(req, {
    action: "file.processing_retried",
    targetType: "file",
    targetId: documentId,
    summary: "Retried processing",
  });
  return res.ok({ message: "Processing started again" });
};

export const postAdminBroadcast = async (req: Request, res: Response) => {
  const broadcast = req.body as BroadcastParams;
  const { recipients } = await sendBroadcast(broadcast);
  await recordAdminAction(req, {
    action: "broadcast.sent",
    targetType: "broadcast",
    targetLabel: broadcast.title,
    summary: `Sent "${broadcast.title}" to ${recipients} ${recipients === 1 ? "person" : "people"}`,
    details: { ...broadcast, recipients },
  });
  return res.ok({ message: `Sending to ${recipients} ${recipients === 1 ? "person" : "people"}`, recipients });
};

export const getAdminAuditLog = async (req: Request, res: Response) => {
  const result = await listAuditLog(req.body as ListAuditLogParams);
  return res.ok({ message: "Audit Log Fetched", ...result });
};
