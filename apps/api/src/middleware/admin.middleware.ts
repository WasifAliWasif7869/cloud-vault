import type { NextFunction, Request, Response } from "express";
import { isAdminSessionVerified } from "../redis/admin-session.js";

export const ADMIN_VERIFICATION_REQUIRED = "ADMIN_VERIFICATION_REQUIRED";

export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user.role !== "admin") return res.forbidden("You need administrator access for this.");
  next();
};

export const adminVerifiedMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  if (!(await isAdminSessionVerified(req.sessionId))) {
    return res
      .status(403)
      .json({ success: false, message: "Confirm it's you to continue.", code: ADMIN_VERIFICATION_REQUIRED });
  }
  next();
};
