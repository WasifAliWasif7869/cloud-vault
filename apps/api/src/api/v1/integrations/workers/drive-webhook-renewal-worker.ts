import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { driveWebhookRenewalQueue } from "../queues/drive-webhook-renewal.js";
import { renewAllDriveWebhooks } from "../use-cases/renew-webhooks.js";
import { driveWorkerOptions } from "./drive-worker.utils.js";

const SIX_DAYS_MS = 6 * 24 * 60 * 60 * 1000;

driveWebhookRenewalQueue
  .add("renewWebhooks", {}, { repeat: { every: SIX_DAYS_MS }, jobId: "drive-webhook-renewal" })
  .catch((err) => logger.error({ err }, "Failed to schedule Drive webhook renewal"));

const driveWebhookRenewalWorker = new Worker(
  "driveWebhookRenewal",
  async () => {
    await renewAllDriveWebhooks();
  },
  driveWorkerOptions,
);

driveWebhookRenewalWorker.on("completed", () => {
  logger.info("Drive webhook renewal completed");
});

driveWebhookRenewalWorker.on("failed", (_job, error) => {
  logger.error({ err: error }, "Drive webhook renewal failed");
});
