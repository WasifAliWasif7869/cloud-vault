import { config } from "../config/index.js";
import { AppError } from "./app-error.js";

export const frontendCallbackUrl = (error?: string) =>
  error
    ? `${config.frontendBaseUrl}/callback?error=${encodeURIComponent(error)}`
    : `${config.frontendBaseUrl}/callback`;

export const oauthFailureMessage = (error: unknown, fallback: string) => {
  if (error instanceof AppError) return error.message;
  console.error(error);
  return fallback;
};
