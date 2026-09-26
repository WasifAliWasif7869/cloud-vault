import type { NextFunction, Request, Response } from "express";
import { SESSION_ID_COOKIE_KEY } from "../config/constants.js";
import { hashSessionToken, resolveSession, sessionCookieOptions } from "../lib/session.js";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const sessionToken = req.cookies[SESSION_ID_COOKIE_KEY] as string | undefined;
  if (!sessionToken) {
    return res.unauthorized("Unauthorized");
  }
  const hashedSessionId = hashSessionToken(sessionToken);
  const result = await resolveSession(hashedSessionId, req.deviceDetails?.ua ?? "");
  if (!result) {
    res.clearCookie(SESSION_ID_COOKIE_KEY, sessionCookieOptions);
    return res.unauthorized("Unauthorized");
  }
  if (result.renewed) {
    res.cookie(SESSION_ID_COOKIE_KEY, sessionToken, sessionCookieOptions);
  }

  req.user = result.user;
  req.sessionId = hashedSessionId;
  req.loggedDeviceDetails = result.session.deviceDetails;

  next();
};
