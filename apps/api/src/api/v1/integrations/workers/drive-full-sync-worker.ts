import { Worker } from "bullmq";
import { runGoogleDriveFullSync } from "../use-cases/run-full-sync.js";
import { driveWorkerOptions, reportDriveSyncFailure } from "./drive-worker.utils.js";

const driveFullSycWorker = new Worker<{ userId: string }>(
  "driveFullSync",
  async (job) => {
    await runGoogleDriveFullSync(job.data.userId);
  },
  driveWorkerOptions,
);

driveFullSycWorker.on("completed", () => {
  console.info("Full Sync Successful");
});

driveFullSycWorker.on("failed", (job, error) => {
  reportDriveSyncFailure(job, error);
});
