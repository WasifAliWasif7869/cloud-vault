import type { IncomingMessage, ServerResponse } from "node:http";
import type { Request } from "express";
import { pino } from "pino";
import { pinoHttp } from "pino-http";
import { config } from "../config/index.js";

export const logger = pino({
  level: config.logLevel,
  base: { service: config.serviceName },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  redact: {
    paths: ["password", "token", "accessToken", "refreshToken", "otp", "*.password", "*.token", "*.otp"],
    censor: "[hidden]",
  },
  transport: config.logPretty ? { target: "pino-pretty", options: { translateTime: "SYS:HH:MM:ss.l" } } : undefined,
});

const statusLevel = (_req: IncomingMessage, res: ServerResponse, err?: Error) => {
  if (err || res.statusCode >= 500) return "error";
  if (res.statusCode >= 400) return "warn";
  return "info";
};

export const httpLogger = pinoHttp({
  logger,
  autoLogging: { ignore: (req) => req.url === "/" },
  customLogLevel: statusLevel,
  customProps: (req) => ({ userId: (req as Request).user?._id?.toString() }),
  serializers: {
    req: (req: IncomingMessage) => ({ method: req.method, path: req.url?.split("?")[0] }),
    res: (res: ServerResponse) => ({ statusCode: res.statusCode }),
  },
});
