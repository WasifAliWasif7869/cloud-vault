import { Queue } from "bullmq";
import DocumentsModel from "../../../../db/models/documents.model.js";
import { defaultQueueConfig } from "../../../../queues/queue.config.js";

export type DriveMirrorJob = { connectorId: string; userId: string; documentId: string; revision: string };

export const driveMirrorQueue = new Queue<DriveMirrorJob>("driveMirror", {
  ...defaultQueueConfig,
  defaultJobOptions: {
    ...defaultQueueConfig.defaultJobOptions,
    attempts: 5,
    backoff: { type: "custom" },
  },
});

const driveMirrorJobId = ({ connectorId, documentId, revision }: Omit<DriveMirrorJob, "userId">) =>
  `drive-mirror-${connectorId}-${documentId}-${revision}`;

export const enqueueDriveMirror = async (job: DriveMirrorJob) => {
  const jobId = driveMirrorJobId(job);
  const previous = await driveMirrorQueue.getJob(jobId);
  if (previous && (await previous.isFailed())) await previous.remove();
  await driveMirrorQueue.add("driveMirror", job, { jobId });
};

export const enqueuePendingDriveMirrors = async (connectorId: string, userId: string, documentIds?: string[]) => {
  const pending = await DocumentsModel.find({
    userId,
    connectorId,
    type: "file",
    trashed: { $ne: true },
    ...(documentIds ? { documentId: { $in: documentIds } } : {}),
    "meta.revision": { $type: "string" },
    $expr: {
      $and: [
        { $ne: ["$meta.mirroredRevision", "$meta.revision"] },
        { $ne: ["$meta.failedRevision", "$meta.revision"] },
      ],
    },
  })
    .select("documentId meta")
    .lean();

  const jobs = pending.flatMap((doc) => {
    const revision = (doc.meta as Record<string, unknown> | undefined)?.revision;
    if (!doc.documentId || typeof revision !== "string") return [];
    const data = { connectorId, userId, documentId: doc.documentId, revision };
    return [{ name: "driveMirror", data, opts: { jobId: driveMirrorJobId(data) } }];
  });
  if (jobs.length) await driveMirrorQueue.addBulk(jobs);
};
