import type { Job } from "bullmq";
import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import { markConnectorSyncFailed } from "../drive.shared.js";

const TEN_MIN_MS = 10 * 60 * 1000;
const BACKOFF_BASE_MS = TEN_MIN_MS / 2 ** 5;

export const reportDriveSyncFailure = (job: Job<{ connectorId: string }> | undefined, error: Error) => {
  logger.error({ err: error, jobId: job?.id, connectorId: job?.data.connectorId }, "Drive sync job failed");
  if (!job) return;
  const attempts = job.opts.attempts ?? 1;
  if (!(error instanceof UnrecoverableError) && job.attemptsMade < attempts) return;
  markConnectorSyncFailed(job.data.connectorId).catch((err) =>
    logger.error({ err, connectorId: job.data.connectorId }, "Failed to mark connector sync failed"),
  );
};

export const driveWorkerOptions = workerConfig({
  settings: {
    backoffStrategy: (attemptsMade: number, _type: string | undefined, error: Error | undefined) => {
      if (error instanceof gaxios.GaxiosError && error.status === 429) {
        return Math.min(BACKOFF_BASE_MS * 2 ** attemptsMade, TEN_MIN_MS);
      }
      return 10;
    },
  },
});
