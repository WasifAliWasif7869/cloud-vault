import { Worker } from "bullmq";
import { runGoogleDriveThumbnailSync } from "../api/v1/integrations/integrations.service.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const driveThumbnailWorker = new Worker<{ userId: string }>(
  "driveThumbnail",
  async (job) => {
    await runGoogleDriveThumbnailSync(job.data.userId);
  },
  driveWorkerOptions,
);

driveThumbnailWorker.on("completed", () => {
  console.info("Drive thumbnails saved");
});

driveThumbnailWorker.on("failed", (_job, error) => {
  console.error(error);
});
