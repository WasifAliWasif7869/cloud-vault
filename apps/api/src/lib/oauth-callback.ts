import { config } from "../config/index.js";
import { logger } from "../lib/logger.js";
import { AppError } from "./app-error.js";

export const frontendCallbackUrl = (error?: string) =>
  error
    ? `${config.frontendBaseUrl}/callback?error=${encodeURIComponent(error)}`
    : `${config.frontendBaseUrl}/callback`;

export const frontendSessionLimitUrl = () => `${config.frontendBaseUrl}/callback?status=session-limit`;

export const oauthFailureMessage = (error: unknown, fallback: string) => {
  if (error instanceof AppError) return error.message;
  logger.error({ err: error }, "OAuth callback failed");
  return fallback;
};
