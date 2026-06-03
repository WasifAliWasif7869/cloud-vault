import { Worker } from "bullmq";
import { runGoogleDriveDeltaSync } from "../api/v1/integrations/integrations.service.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const driveDeltaSyncWorker = new Worker<{ userId: string }>(
  "driveDeltaSync",
  async (job) => {
    console.log("calling this worker");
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
