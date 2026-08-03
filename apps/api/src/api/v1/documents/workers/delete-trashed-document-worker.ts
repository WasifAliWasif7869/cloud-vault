import { Worker } from "bullmq";
import { config } from "../../../../config/index.js";
import type { DeleteTrashedDocumentPayload } from "../queues/delete-trashed-document.js";
import { deleteExpiredTrashedDocument } from "../use-cases/delete-expired-trashed-document.js";

const deleteTrashedDocumentWorker = new Worker<DeleteTrashedDocumentPayload>(
  "deleteTrashedDocument",
  async (job) => {
    await deleteExpiredTrashedDocument(job.data);
  },
  {
    connection: {
      host: config.redisHost,
      port: config.redisPort,
    },
  },
);

deleteTrashedDocumentWorker.on("completed", (job) => {
  console.info(`Deleted trashed document ${job.data.documentId}`);
});

deleteTrashedDocumentWorker.on("failed", (job, err) => {
  console.error(`Failed to delete trashed document ${job?.data.documentId}:`, err);
});
