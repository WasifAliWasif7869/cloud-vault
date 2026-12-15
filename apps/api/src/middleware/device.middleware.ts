import type { NextFunction, Request, Response } from "express";
import { UAParser } from "ua-parser-js";

export interface DeviceDetails {
  ip: string | null;
  ua: string;
  browser: { name: string | null; version: string | null; major: string | null };
  os: { name: string | null; version: string | null };
  device: { type: string | null; vendor: string | null; model: string | null };
  engine: { name: string | null; version: string | null };
  cpu: { architecture: string | null };
}

const emptyToNull = (value?: string | null): string | null => value || null;

const getClientIp = (req: Request): string | null => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0]?.trim() || null;
  }
  return req.ip || req.socket.remoteAddress || null;
};

export const deviceMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const uaString = req.headers["user-agent"] ?? "";
  const { browser, os, device, engine, cpu } = new UAParser(uaString).getResult();

  req.deviceDetails = {
    ip: getClientIp(req),
    ua: uaString,
    browser: {
      name: emptyToNull(browser.name),
      version: emptyToNull(browser.version),
      major: emptyToNull(browser.major),
    },
    os: {
      name: emptyToNull(os.name),
      version: emptyToNull(os.version),
    },
    device: {
      type: emptyToNull(device.type),
      vendor: emptyToNull(device.vendor),
      model: emptyToNull(device.model),
    },
    engine: {
      name: emptyToNull(engine.name),
      version: emptyToNull(engine.version),
    },
    cpu: {
      architecture: emptyToNull(cpu.architecture),
    },
  };

  next();
};
