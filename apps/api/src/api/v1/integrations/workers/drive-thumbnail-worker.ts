import { Worker } from "bullmq";
import { runGoogleDriveThumbnailSync } from "../use-cases/run-thumbnail-sync.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const driveThumbnailWorker = new Worker<{ connectorId: string }>(
  "driveThumbnail",
  async (job) => {
    await runGoogleDriveThumbnailSync(job.data.connectorId);
  },
  driveWorkerOptions,
);

driveThumbnailWorker.on("completed", () => {
  console.info("Drive thumbnails saved");
});

driveThumbnailWorker.on("failed", (_job, error) => {
  console.error(error);
});
