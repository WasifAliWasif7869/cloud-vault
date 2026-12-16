import { Queue } from "bullmq";
import type { Request } from "express";
import AdminAuditLogModel, { type AdminAuditTarget } from "../../../db/models/admin-audit-log.model.js";
import { defaultQueueConfig } from "../../../queues/queue.config.js";

export const ADMIN_QUEUES = [
  { name: "mediaProcessing", label: "Video processing" },
  { name: "generateThumbnail", label: "Thumbnails" },
  { name: "embedFile", label: "Smart Search indexing" },
  { name: "computeChecksum", label: "Checksums" },
  { name: "fileDedup", label: "Duplicate detection" },
  { name: "deleteFileEmbeddings", label: "Search index cleanup" },
  { name: "deleteTrashedDocument", label: "Trash auto-delete" },
  { name: "bucketFileCleaner", label: "Storage cleanup" },
  { name: "driveFullSync", label: "Google Drive full sync" },
  { name: "driveDeltaSync", label: "Google Drive change sync" },
  { name: "driveMirror", label: "Google Drive file copies" },
  { name: "driveThumbnail", label: "Google Drive thumbnails" },
  { name: "driveWebhookRenewal", label: "Google Drive webhook renewal" },
  { name: "sendEmail", label: "Emails" },
  { name: "syncSubscription", label: "Subscription sync" },
] as const;

export type AdminQueueName = (typeof ADMIN_QUEUES)[number]["name"];
export const ADMIN_QUEUE_NAMES = ADMIN_QUEUES.map(({ name }) => name) as [AdminQueueName, ...AdminQueueName[]];

const queues = new Map<AdminQueueName, Queue>();

export const getAdminQueue = (name: AdminQueueName) => {
  let queue = queues.get(name);
  if (!queue) {
    queue = new Queue(name, defaultQueueConfig);
    queues.set(name, queue);
  }
  return queue;
};

type AdminAction = {
  action: string;
  targetType: AdminAuditTarget;
  targetId?: string | null;
  targetLabel?: string | null;
  summary: string;
  details?: unknown;
};

export const recordAdminAction = async (req: Request, entry: AdminAction) => {
  await AdminAuditLogModel.create({
    adminId: req.user._id,
    adminEmail: req.user.email,
    ip: req.deviceDetails?.ip ?? null,
    targetId: null,
    targetLabel: null,
    details: null,
    ...entry,
  });
};

const SENSITIVE_KEY = /token|secret|password|otp|authorization|cookie/i;

export const redactJobData = (value: unknown, depth = 0): unknown => {
  if (depth > 4) return "…";
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => redactJobData(item, depth + 1));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        SENSITIVE_KEY.test(key) ? "[hidden]" : redactJobData(item, depth + 1),
      ]),
    );
  }
  if (typeof value === "string" && value.length > 300) return `${value.slice(0, 300)}…`;
  return value;
};

export const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
