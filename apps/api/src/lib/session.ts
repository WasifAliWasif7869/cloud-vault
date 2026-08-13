import crypto from "node:crypto";
import type { Request, Response } from "express";
import { serializeSessionForClient } from "../api/v1/profile/profile.serializer.js";
import {
  OTP_LENGTH,
  SESSION_ACTIVITY_THROTTLE,
  SESSION_EXPIRY_TIME,
  SESSION_ID_COOKIE_KEY,
} from "../config/constants.js";
import UserModel from "../db/models/user.model.js";
import {
  createRedisSession,
  getSessionDetails,
  updateSessionActivity,
  updateSessionExpiry,
} from "../redis/auth-session.js";
import { cacheUser, getCachedUser } from "../redis/user-cache.js";
import { emitSessionAdded } from "../types/socket.js";
import { AppError } from "./app-error.js";

export const generateOTP = (length: number = OTP_LENGTH) => {
  let otp = "";
  for (let index = 0; index < length; index++) {
    otp += crypto.randomInt(0, 10);
  }
  return otp;
};

export const hashSessionToken = (sessionToken: string) =>
  crypto.createHash("sha256").update(sessionToken).digest("hex");

export const establishUserSession = async (userId: string, req: Request, res: Response) => {
  const sessionToken = crypto.randomBytes(32).toString("hex");
  const hashedSessionId = hashSessionToken(sessionToken);

  const session = await createRedisSession({
    hashedSessionId,
    userId,
    deviceDetails: req.deviceDetails,
  });
  if (!session) {
    throw AppError.internal("Could not start your session. Please try again.");
  }

  res.cookie(SESSION_ID_COOKIE_KEY, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_EXPIRY_TIME,
  });

  emitSessionAdded(userId, serializeSessionForClient({ hashedSessionId, ...session }));

  return hashedSessionId;
};

export const resolveSession = async (hashedSessionId: string, ua: string) => {
  const session = await getSessionDetails(hashedSessionId);
  if (!session) return null;
  if (session.deviceDetails?.ua !== ua) return null;

  let user = await getCachedUser(session.userId);
  if (!user) {
    const dbUser = await UserModel.findById(session.userId).select("-password").lean();
    if (!dbUser) return null;

    const { password: _password, ...safeUser } = dbUser;
    user = {
      ...safeUser,
      _id: dbUser._id.toString(),
      parentDirectoryId: dbUser.parentDirectoryId.toString(),
    };
    await cacheUser(user);
  }

  const now = Date.now();
  if (now - session.lastActivityAt > SESSION_ACTIVITY_THROTTLE) {
    session.lastActivityAt = now;
    await updateSessionActivity(hashedSessionId, session);
    await updateSessionExpiry(hashedSessionId);
  }

  return { session, user };
};
