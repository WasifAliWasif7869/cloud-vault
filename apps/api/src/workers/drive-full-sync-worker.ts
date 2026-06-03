import { Worker } from "bullmq";
import { runGoogleDriveFullSync } from "../api/v1/integrations/integrations.service.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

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

driveFullSycWorker.on("failed", (_job, error) => {
  console.error(error);
});
