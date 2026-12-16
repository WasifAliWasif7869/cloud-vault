import type { Job } from "bullmq";
import { AppError } from "../../../../lib/app-error.js";
import type { ListJobsParams } from "../admin.schema.js";
import { ADMIN_QUEUES, type AdminQueueName, getAdminQueue, redactJobData } from "../admin.shared.js";

const serializeJob = (job: Job) => ({
  id: job.id ?? "",
  name: job.name,
  data: redactJobData(job.data),
  attemptsMade: job.attemptsMade,
  failedReason: job.failedReason || null,
  timestamp: job.timestamp,
  processedOn: job.processedOn ?? null,
  finishedOn: job.finishedOn ?? null,
  delay: job.delay,
});

export const listQueues = async () =>
  Promise.all(
    ADMIN_QUEUES.map(async ({ name, label }) => {
      const queue = getAdminQueue(name);
      const [counts, paused] = await Promise.all([
        queue.getJobCounts("active", "waiting", "delayed", "failed", "completed"),
        queue.isPaused(),
      ]);
      return { name, label, paused, counts };
    }),
  );

export const listQueueJobs = async (name: AdminQueueName, { state, page, pageSize }: ListJobsParams) => {
  const queue = getAdminQueue(name);
  const start = (page - 1) * pageSize;
  const [jobs, counts] = await Promise.all([
    queue.getJobs([state], start, start + pageSize - 1),
    queue.getJobCounts(state),
  ]);
  return { jobs: jobs.filter(Boolean).map(serializeJob), total: counts[state] ?? 0, page, pageSize };
};

const findJob = async (name: AdminQueueName, jobId: string) => {
  const job = await getAdminQueue(name).getJob(jobId);
  if (!job) throw AppError.notFound("That job no longer exists");
  return job;
};

export const retryQueueJob = async (name: AdminQueueName, jobId: string) => {
  const job = await findJob(name, jobId);
  if (!(await job.isFailed())) throw AppError.badRequest("Only failed jobs can be retried");
  await job.retry("failed");
};

export const removeQueueJob = async (name: AdminQueueName, jobId: string) => {
  const job = await findJob(name, jobId);
  if (await job.isActive()) throw AppError.badRequest("This job is running and can't be removed");
  await job.remove();
};

export const retryAllFailedJobs = async (name: AdminQueueName) => {
  const queue = getAdminQueue(name);
  const { failed = 0 } = await queue.getJobCounts("failed");
  if (failed) await queue.retryJobs({ state: "failed", count: 1000 });
  return failed;
};

export const setQueuePaused = async (name: AdminQueueName, paused: boolean) => {
  const queue = getAdminQueue(name);
  if (paused) await queue.pause();
  else await queue.resume();
};
