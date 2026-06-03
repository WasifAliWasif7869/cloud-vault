import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export type WebhookTokenPayload = { userId: string };

/** Signs a token embedded in a Drive watch channel, returned to us as `X-Goog-Channel-Token`. */
export const signWebhookToken = (payload: WebhookTokenPayload) => jwt.sign(payload, config.jwtSecret);

/** Verifies a webhook channel token, returning its payload or null when invalid/expired. */
export const verifyWebhookToken = (token?: string): WebhookTokenPayload | null => {
  if (!token) return null;
  try {
    return jwt.verify(token, config.jwtSecret) as WebhookTokenPayload;
  } catch {
    return null;
  }
};
