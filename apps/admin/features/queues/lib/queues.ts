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
