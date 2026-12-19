import { Worker } from "bullmq";
import { logger } from "../../../../lib/logger.js";
import { workerConfig } from "../../../../queues/queue.config.js";
import type { DeleteTrashedDocumentPayload } from "../queues/delete-trashed-document.js";
import { deleteExpiredTrashedDocument } from "../use-cases/delete-expired-trashed-document.js";

const deleteTrashedDocumentWorker = new Worker<DeleteTrashedDocumentPayload>(
  "deleteTrashedDocument",
  async (job) => {
    await deleteExpiredTrashedDocument(job.data);
  },
  workerConfig(),
);

deleteTrashedDocumentWorker.on("completed", (job) => {
  logger.info({ documentId: job.data.documentId }, "Deleted trashed document");
});

deleteTrashedDocumentWorker.on("failed", (job, err) => {
  logger.error({ err, documentId: job?.data.documentId }, "Failed to delete trashed document");
});
