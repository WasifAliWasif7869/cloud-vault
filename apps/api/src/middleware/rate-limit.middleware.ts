import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { RATE_LIMITS } from "../config/constants.js";
import { AppError } from "../lib/app-error.js";
import { tryFn } from "../lib/global-functions.js";
import { rateLimitedRequests } from "../lib/metrics.js";
import { redisClient } from "../redis/index.js";

type RateLimitName = keyof typeof RATE_LIMITS;
type KeyResolver = (req: Request) => string | null | undefined;

const byIp: KeyResolver = (req) => req.ip ?? req.socket.remoteAddress;
const bySession: KeyResolver = (req) => req.sessionId;
const byUser: KeyResolver = (req) => req.user?._id?.toString();
const byEmail: KeyResolver = (req) => {
  const email: unknown = req.body?.email;
  if (typeof email !== "string" || !email.trim()) return null;
  return crypto.createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
};

const formatWait = (seconds: number) =>
  seconds >= 60 ? `${Math.ceil(seconds / 60)} minute${seconds > 60 ? "s" : ""}` : `${seconds} seconds`;

const rateLimit =
  (name: RateLimitName, resolveKey: KeyResolver, message?: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const id = resolveKey(req);
    if (!id) return next();

    const { limit, windowSeconds } = RATE_LIMITS[name];
    const key = `rate-limit:${name}:${id}`;
    const [error, replies] = await tryFn(() =>
      redisClient.multi().incr(key).expire(key, windowSeconds, "NX").ttl(key).exec(),
    );
    if (error) {
      req.log.warn({ err: error, limiter: name }, "Rate limiter unavailable, allowing request");
      return next();
    }

    const count = Number(replies[0]);
    const ttl = Number(replies[2]);
    const resetSeconds = ttl > 0 ? ttl : windowSeconds;
    res.setHeader("RateLimit-Limit", limit);
    res.setHeader("RateLimit-Remaining", Math.max(0, limit - count));
    res.setHeader("RateLimit-Reset", resetSeconds);

    if (count > limit) {
      rateLimitedRequests.inc({ limiter: name });
      req.log.warn({ limiter: name, limit, windowSeconds }, "Rate limit exceeded");
      res.setHeader("Retry-After", resetSeconds);
      throw new AppError(429, message ?? `Too many requests. Try again in ${formatWait(resetSeconds)}.`);
    }
    next();
  };

export const apiRateLimit = rateLimit("api", byIp);
export const sessionRateLimit = rateLimit("session", bySession);
export const signInIpRateLimit = rateLimit("signInIp", byIp, "Too many sign-in attempts. Try again later.");
export const signInEmailRateLimit = rateLimit(
  "signInEmail",
  byEmail,
  "Too many sign-in attempts for this account. Try again later.",
);
export const signInCodeRateLimit = rateLimit("signInCode", byIp);
export const signInCodeResendRateLimit = rateLimit("signInCodeResend", byIp);
export const signUpRateLimit = rateLimit(
  "signUpIp",
  byIp,
  "Too many accounts created from this network. Try again later.",
);
export const verifyEmailRateLimit = rateLimit(
  "verifyEmail",
  byEmail,
  "Too many verification attempts. Try again later.",
);
export const googleLoginRateLimit = rateLimit("googleLoginIp", byIp, "Too many sign-in attempts. Try again later.");
export const accountChangeRateLimit = rateLimit("accountChange", byUser);
export const adminCodeRateLimit = rateLimit("adminCode", byUser, "Too many codes requested. Try again later.");
export const chatMessageRateLimit = rateLimit("chatMessage", bySession);
export const dictationRateLimit = rateLimit("dictation", bySession);
export const searchRateLimit = rateLimit("search", bySession);
export const browserSessionRateLimit = rateLimit("browserSession", bySession);
