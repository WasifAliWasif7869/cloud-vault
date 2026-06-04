import { Worker } from "bullmq";
import { renewAllDriveWebhooks } from "../api/v1/integrations/integrations.service.js";
import { driveWebhookRenewalQueue } from "../queues/drive-webhook-renewal.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const SIX_DAYS_MS = 6 * 24 * 60 * 60 * 1000;

// Register a single repeatable job so channels are renewed before the 7-day expiry.
driveWebhookRenewalQueue
  .add("renewWebhooks", {}, { repeat: { every: SIX_DAYS_MS }, jobId: "drive-webhook-renewal" })
  .catch(console.error);

const driveWebhookRenewalWorker = new Worker(
  "driveWebhookRenewal",
  async () => {
    await renewAllDriveWebhooks();
  },
  driveWorkerOptions,
);

driveWebhookRenewalWorker.on("completed", () => {
  console.info("Drive webhook renewal completed");
});

driveWebhookRenewalWorker.on("failed", (_job, error) => {
  console.error("Drive webhook renewal failed:", error);
});
