import { Queue } from "bullmq";
import { TRASH_RETENTION_PERIOD } from "../../../../config/constants.js";
import { tryFn } from "../../../../lib/global-functions.js";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export type DeleteTrashedDocumentPayload = {
  userId: string;
  documentId: string;
};

const deleteTrashedDocumentQueue = new Queue<DeleteTrashedDocumentPayload>(
  "deleteTrashedDocument",
  {
    ...defaultQueueConfig,
    defaultJobOptions: {
      ...defaultQueueConfig.defaultJobOptions,
      attempts: 5,
      backoff: { type: "exponential", delay: 60_000 },
    },
  },
);

const deletionJobId = ({ userId, documentId }: DeleteTrashedDocumentPayload) =>
  `delete-trashed:${userId}:${documentId}`;

export const cancelScheduledDeletion = async (
  payload: DeleteTrashedDocumentPayload,
) => {
  const job = await deleteTrashedDocumentQueue.getJob(deletionJobId(payload));
  if (!job) return;
  const [error] = await tryFn(() => job.remove());
  if (error)
    console.error(
      `Failed to cancel scheduled deletion for document ${payload.documentId}:`,
      error,
    );
};

export const scheduleDeletion = async (
  payload: DeleteTrashedDocumentPayload,
  trashedAt?: Date | null,
) => {
  const elapsed = trashedAt ? Date.now() - trashedAt.getTime() : 0;
  await cancelScheduledDeletion(payload);
  await deleteTrashedDocumentQueue.add("deleteTrashedDocument", payload, {
    delay: Math.max(TRASH_RETENTION_PERIOD - elapsed, 0),
    jobId: deletionJobId(payload),
  });
};
