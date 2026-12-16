import { Queue } from "bullmq";
import UserModel from "../../../../db/models/user.model.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { getUserLimits } from "../../../../lib/limits/index.js";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export type DeleteTrashedDocumentPayload = {
  userId: string;
  documentId: string;
};

const deleteTrashedDocumentQueue = new Queue<DeleteTrashedDocumentPayload>("deleteTrashedDocument", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "exponential", delay: 60_000 },
  },
});

const deletionJobId = ({ userId, documentId }: DeleteTrashedDocumentPayload) =>
  `delete-trashed:${userId}:${documentId}`;

export const cancelScheduledDeletion = async (payload: DeleteTrashedDocumentPayload) => {
  const job = await deleteTrashedDocumentQueue.getJob(deletionJobId(payload));
  if (!job) return;
  const [error] = await tryFn(() => job.remove());
  if (error) console.error(`Failed to cancel scheduled deletion for document ${payload.documentId}:`, error);
};

const DAY = 24 * 60 * 60 * 1000;

const getTrashRetention = async (userId: string) => {
  const user = await UserModel.findById(userId).select("subscription limitOverrides").lean();
  return user ? getUserLimits(user).trashRetentionDays * DAY : DAY;
};

export const scheduleDeletion = async (payload: DeleteTrashedDocumentPayload, trashedAt?: Date | null) => {
  const elapsed = trashedAt ? Date.now() - trashedAt.getTime() : 0;
  const retention = await getTrashRetention(payload.userId);
  await cancelScheduledDeletion(payload);
  await deleteTrashedDocumentQueue.add("deleteTrashedDocument", payload, {
    delay: Math.max(retention - elapsed, 0),
    jobId: deletionJobId(payload),
  });
};
