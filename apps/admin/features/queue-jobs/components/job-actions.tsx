"use client";

import { useJobState } from "../hooks/use-job-state";
import type { QueueJob } from "../lib/jobs";
import RemoveJobButton from "./remove-job-button";
import RetryJobButton from "./retry-job-button";

export default function JobActions({ job }: { job: QueueJob }) {
  const state = useJobState();

  return (
    <div className="flex justify-end gap-1">
      {state === "failed" && <RetryJobButton jobId={job.id} />}
      {state !== "active" && <RemoveJobButton jobId={job.id} />}
    </div>
  );
}
