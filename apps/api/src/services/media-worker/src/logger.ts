import { pino } from "pino";
import { config } from "./config.ts";

export const logger = pino({
  level: config.logLevel,
  base: { service: config.serviceName },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  transport: config.logPretty ? { target: "pino-pretty", options: { translateTime: "SYS:HH:MM:ss.l" } } : undefined,
});
