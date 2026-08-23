import type { Job } from "bullmq";
import { UnrecoverableError } from "bullmq";
import { gaxios } from "google-auth-library";
import { config } from "../../../../config/index.js";
import { markConnectorSyncFailed } from "../drive.shared.js";

const TEN_MIN_MS = 10 * 60 * 1000;
const BACKOFF_BASE_MS = TEN_MIN_MS / 2 ** 5;

export const reportDriveSyncFailure = (job: Job<{ connectorId: string }> | undefined, error: Error) => {
  console.error(error);
  if (!job) return;
  const attempts = job.opts.attempts ?? 1;
  if (!(error instanceof UnrecoverableError) && job.attemptsMade < attempts) return;
  markConnectorSyncFailed(job.data.connectorId).catch(console.error);
};

export const driveWorkerOptions = {
  connection: { host: config.redisHost, port: config.redisPort },
  settings: {
    backoffStrategy: (attemptsMade: number, _type: string | undefined, error: Error | undefined) => {
      if (error instanceof gaxios.GaxiosError && error.status === 429) {
        return Math.min(BACKOFF_BASE_MS * 2 ** attemptsMade, TEN_MIN_MS);
      }
      return 10;
    },
  },
};
