import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { runGoogleDriveFullSync } from "../use-cases/run-full-sync.js";
import { driveWorkerOptions, reportDriveSyncFailure } from "./drive-worker.utils.js";

const driveFullSycWorker = new Worker<{ connectorId: string }>(
  "driveFullSync",
  async (job) => {
    await runGoogleDriveFullSync(job.data.connectorId);
  },
  driveWorkerOptions,
);

driveFullSycWorker.on("completed", () => {
  logger.info("Drive full sync completed");
});

driveFullSycWorker.on("failed", (job, error) => {
  reportDriveSyncFailure(job, error);
});
