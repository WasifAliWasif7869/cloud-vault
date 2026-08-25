import type { NextFunction, Request, Response } from "express";
import { DEFAULT_TIMEZONE, TIMEZONE_HEADER } from "../config/constants.js";

const MAX_TIMEZONE_LENGTH = 64;

export const isValidTimezone = (timezone: string) => {
  if (!timezone || timezone.length > MAX_TIMEZONE_LENGTH) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

/**
 * Clients send their IANA zone so date bucketing lines up with the user's own
 * calendar days. Anything missing or unrecognised falls back to UTC.
 */
export const timezoneMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers[TIMEZONE_HEADER];
  const timezone = typeof header === "string" ? header.trim() : "";
  req.timezone = isValidTimezone(timezone) ? timezone : DEFAULT_TIMEZONE;
  next();
};
