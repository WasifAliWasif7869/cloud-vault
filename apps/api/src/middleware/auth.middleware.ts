import type { NextFunction, Request, Response } from "express";
import { SESSION_ID_COOKIE_KEY } from "../config/constants.js";
import { getSessionDetails } from "../redis/auth-session.js";

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const sid = req.cookies.sid as string;
  if (!sid) {
    return res.unauthorized("Unauthorized");
  }
  const result = await getSessionDetails(sid);
  if (!result) {
    res.clearCookie(SESSION_ID_COOKIE_KEY);
    return res.unauthorized("Unauthorized");
  }
  if (req.deviceDetails?.ua !== result.deviceDetails?.ua) {
    res.clearCookie(SESSION_ID_COOKIE_KEY);
    return res.unauthorized("Unauthorized");
  }
  req.user = result.user;
  req.sessionId = result.sessionId;
  req.loggedDeviceDetails = result.deviceDetails;

  next();
};
