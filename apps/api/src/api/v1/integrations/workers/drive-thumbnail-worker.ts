import { Worker } from "bullmq";
import { runGoogleDriveThumbnailSync } from "../use-cases/run-thumbnail-sync.js";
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
