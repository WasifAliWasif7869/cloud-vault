import { toast } from "sonner";

export const JOB_STATES = [
  "failed",
  "active",
  "waiting",
  "delayed",
  "completed",
] as const;
export type JobState = (typeof JOB_STATES)[number];

export const JOB_STATE_LABEL: Record<JobState, string> = {
  failed: "Failed",
  active: "Active",
  waiting: "Waiting",
  delayed: "Delayed",
  completed: "Completed",
};

export interface AdminQueue {
  name: string;
  label: string;
  paused: boolean;
  counts: Record<JobState, number>;
}

export const QUEUES_REFRESH_MS = 10_000;

export interface BulkResult {
  succeeded: number;
  failed: number;
}

export const countSettled = (
  results: PromiseSettledResult<unknown>[],
): BulkResult => {
  const failed = results.filter(
    (result) => result.status === "rejected",
  ).length;
  return { succeeded: results.length - failed, failed };
};

export const queuesLabel = (count: number) =>
  `${count} ${count === 1 ? "queue" : "queues"}`;

export const selectQueues = (
  queues: AdminQueue[] | undefined,
  names: string[],
) =>
  (queues ?? []).filter((queue) => names.includes(queue.name));

export const notifyBulkResult = (
  verb: string,
  { succeeded, failed }: BulkResult,
) => {
  if (failed === 0) {
    toast.success(`${verb} ${queuesLabel(succeeded)}.`);
    return;
  }
  toast.error(
    `${verb} ${succeeded} of ${queuesLabel(succeeded + failed)}. ${failed} failed, try again.`,
  );
};
