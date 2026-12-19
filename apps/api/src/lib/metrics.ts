import { createServer } from "node:http";
import { Counter, collectDefaultMetrics, Gauge, Histogram, Registry } from "@prometheus-io/client";
import type { NextFunction, Request, Response } from "express";
import { ADMIN_QUEUES, getAdminQueue } from "../api/v1/admin/admin.shared.js";
import { tryFn } from "./global-functions.js";
import { logger } from "./logger.js";

const JOB_STATES = ["waiting", "active", "delayed", "failed", "completed", "prioritized", "waiting-children"] as const;

const registry = new Registry();

export const initMetrics = (service: string) => {
  registry.setDefaultLabels({ service });
  collectDefaultMetrics({ register: registry });
};

const httpRequestDuration = new Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
  registers: [registry],
});

export const rateLimitedRequests = new Counter({
  name: "http_rate_limited_total",
  help: "Requests rejected by a rate limiter",
  labelNames: ["limiter"] as const,
  registers: [registry],
});

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    const route = req.route ? `${req.baseUrl}${req.route.path}` : "unmatched";
    end({ method: req.method, route, status_code: res.statusCode });
  });
  next();
};

export const registerQueueMetrics = () =>
  new Gauge({
    name: "bullmq_queue_jobs",
    help: "BullMQ jobs per queue and state",
    labelNames: ["queue", "state"] as const,
    registers: [registry],
    async collect() {
      const counts = await Promise.all(
        ADMIN_QUEUES.map(async ({ name }) => ({ name, counts: await getAdminQueue(name).getJobCounts(...JOB_STATES) })),
      );
      this.reset();
      for (const { name, counts: byState } of counts) {
        for (const state of JOB_STATES) this.set({ queue: name, state }, byState[state] ?? 0);
      }
    },
  });

export const startMetricsServer = (port: number) => {
  const server = createServer(async (req, res) => {
    if (req.url !== "/metrics") {
      res.writeHead(404).end();
      return;
    }
    const [error, body] = await tryFn(() => registry.metrics());
    if (error) {
      logger.error({ err: error }, "Metrics scrape failed");
      res.writeHead(500).end();
      return;
    }
    res.writeHead(200, { "Content-Type": registry.contentType }).end(body);
  });
  server.listen(port, () => logger.info({ port }, `Metrics on http://localhost:${port}/metrics`));
  return server;
};
