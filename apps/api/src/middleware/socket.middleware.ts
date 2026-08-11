import type { ExtendedError } from "socket.io";
import { SESSION_ID_COOKIE_KEY } from "../config/constants.js";
import { hashSessionToken, resolveSession } from "../lib/session.js";
import type { TypedSocket } from "../types/socket.js";

const parseCookies = (cookieHeader?: string): Record<string, string> => {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
  }
  return cookies;
};

export const socketAuthMiddleware = async (socket: TypedSocket, next: (err?: ExtendedError) => void) => {
  const cookies = parseCookies(socket.handshake.headers.cookie);
  const sessionToken = cookies[SESSION_ID_COOKIE_KEY];
  if (!sessionToken) {
    return next(new Error("Unauthorized"));
  }
  const hashedSessionId = hashSessionToken(sessionToken);
  const ua = socket.handshake.headers["user-agent"] ?? "";
  const result = await resolveSession(hashedSessionId, ua);
  if (!result) {
    return next(new Error("Unauthorized"));
  }
  socket.data.user = result.user;
  socket.data.sessionId = hashedSessionId;
  socket.data.loggedDeviceDetails = result.session.deviceDetails;

  next();
};
