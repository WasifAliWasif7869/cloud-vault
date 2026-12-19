import { createServer } from "node:http";
import { collectDefaultMetrics, Histogram, Registry } from "@prometheus-io/client";
import { config } from "./config.ts";
import { logger } from "./logger.ts";

const registry = new Registry();
registry.setDefaultLabels({ service: config.serviceName });
collectDefaultMetrics({ register: registry });

export const mediaJobDuration = new Histogram({
  name: "media_job_duration_seconds",
  help: "Media job duration in seconds",
  labelNames: ["type", "compute", "status"] as const,
  buckets: [0.1, 0.5, 1, 2.5, 5, 10, 30, 60, 120, 300, 600, 1200, 3600],
  registers: [registry],
});

export const startMetricsServer = (port: number) => {
  const server = createServer(async (req, res) => {
    if (req.url !== "/metrics") {
      res.writeHead(404).end();
      return;
    }
    const body = await registry.metrics().catch((error: Error) => {
      logger.error({ err: error }, "Metrics scrape failed");
      return null;
    });
    if (body === null) {
      res.writeHead(500).end();
      return;
    }
    res.writeHead(200, { "Content-Type": registry.contentType }).end(body);
  });
  server.listen(port, () => logger.info({ port }, `Metrics on http://localhost:${port}/metrics`));
  return server;
};
