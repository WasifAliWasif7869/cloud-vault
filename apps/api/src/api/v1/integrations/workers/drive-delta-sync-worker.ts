import { Worker } from "bullmq";
import { runGoogleDriveDeltaSync } from "../use-cases/run-delta-sync.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const driveDeltaSyncWorker = new Worker<{ userId: string }>(
  "driveDeltaSync",
  async (job) => {
    await runGoogleDriveDeltaSync(job.data.userId);
  },
  driveWorkerOptions,
);

driveDeltaSyncWorker.on("completed", () => {
  console.info("Delta Sync Successful");
});

driveDeltaSyncWorker.on("failed", (_job, error) => {
  console.error(error);
});
