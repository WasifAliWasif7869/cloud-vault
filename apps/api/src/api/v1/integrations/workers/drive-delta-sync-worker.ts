import { Worker } from "bullmq";
import { runGoogleDriveDeltaSync } from "../use-cases/run-delta-sync.js";
import { driveWorkerOptions, reportDriveSyncFailure } from "./drive-worker.utils.js";

const driveDeltaSyncWorker = new Worker<{ connectorId: string }>(
  "driveDeltaSync",
  async (job) => {
    await runGoogleDriveDeltaSync(job.data.connectorId);
  },
  driveWorkerOptions,
);

driveDeltaSyncWorker.on("completed", () => {
  console.info("Delta Sync Successful");
});

driveDeltaSyncWorker.on("failed", (job, error) => {
  reportDriveSyncFailure(job, error);
});
