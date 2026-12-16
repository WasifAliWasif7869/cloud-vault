import { embedFileWorker } from "./api/v1/documents/workers/embed-file-worker.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import { closeModalInference, connectModalInference } from "./lib/modal-inference.js";
import { loadSettings } from "./lib/settings/index.js";
import connectToQdrant from "./qdrant/index.js";

await connectToDB();
await loadSettings();
await connectToQdrant();
if (config.computeBackend === "modal") console.info("Modal ready", await connectModalInference());

console.info("embed worker listening", {
  queue: embedFileWorker.name,
  concurrency: config.embedWorkerConcurrency,
  compute: config.computeBackend,
});

const shutdown = async (signal: string) => {
  console.info("shutting down", { signal });
  setTimeout(() => process.exit(0), 30_000).unref();
  await embedFileWorker.close();
  closeModalInference();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
