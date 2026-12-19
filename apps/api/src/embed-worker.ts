import { embedFileWorker } from "./api/v1/documents/workers/embed-file-worker.js";
import { config } from "./config/index.js";
import { connectToDB } from "./db/connection.js";
import { logger } from "./lib/logger.js";
import { initMetrics, startMetricsServer } from "./lib/metrics.js";
import { closeModalInference, connectModalInference } from "./lib/modal-inference.js";
import { loadSettings } from "./lib/settings/index.js";
import connectToQdrant from "./qdrant/index.js";

initMetrics("embed-worker");

await connectToDB();
await loadSettings();
await connectToQdrant();
if (config.computeBackend === "modal") logger.info(await connectModalInference(), "Modal ready");

const metricsServer = startMetricsServer(config.embedMetricsPort);

logger.info(
  {
    queue: embedFileWorker.name,
    concurrency: config.embedWorkerConcurrency,
    compute: config.computeBackend,
  },
  "Embed worker listening",
);

const shutdown = async (signal: string) => {
  logger.info({ signal }, "Shutting down");
  setTimeout(() => process.exit(0), 30_000).unref();
  await embedFileWorker.close();
  closeModalInference();
  metricsServer.close();
  process.exit(0);
};

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
