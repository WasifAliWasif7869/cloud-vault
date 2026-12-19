import crypto from "node:crypto";
import type { CookieOptions, Request, Response } from "express";
import { serializeSessionForClient } from "../api/v1/profile/profile.serializer.js";
import {
  OTP_LENGTH,
  PENDING_LOGIN_EXPIRY_TIME,
  SESSION_ACTIVITY_THROTTLE,
  SESSION_ID_COOKIE_KEY,
} from "../config/constants.js";
import { config } from "../config/index.js";
import UserModel from "../db/models/user.model.js";
import {
  createRedisSession,
  getSessionDetails,
  revokeSessionsOverLimit,
  updateSessionActivity,
  updateSessionExpiry,
} from "../redis/auth-session.js";
import { cacheUser, getCachedUser } from "../redis/user-cache.js";
import { emitSessionAdded, emitSessionsRevoked } from "../types/socket.js";
import { AppError } from "./app-error.js";
import { formatDevice, formatLocation } from "./emails/email.utils.js";
import { getUserLimits } from "./limits/index.js";
import { notifyUser } from "./notifications/notify-user.js";
import { getSettings } from "./settings/index.js";

export const generateOTP = (length: number = OTP_LENGTH) => {
  let otp = "";
  for (let index = 0; index < length; index++) {
    otp += crypto.randomInt(0, 10);
  }
  return otp;
};

export const hashSessionToken = (sessionToken: string) =>
  crypto.createHash("sha256").update(sessionToken).digest("hex");

const isLocalhost = ["localhost", "127.0.0.1"].includes(new URL(config.baseUrl).hostname);

export const getSessionLifetime = () => getSettings().security.sessionLifetimeDays * 24 * 60 * 60 * 1000;

export const sessionCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  maxAge: getSessionLifetime(),
  domain: config.sessionCookieDomain,
  ...(isLocalhost ? { sameSite: "none", secure: true } : { sameSite: "lax" }),
});

export const pendingLoginCookieOptions = (): CookieOptions => ({
  ...sessionCookieOptions(),
  maxAge: PENDING_LOGIN_EXPIRY_TIME,
});

export const establishUserSession = async (userId: string, req: Request, res: Response, notifyNewLogin = false) => {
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

  res.cookie(SESSION_ID_COOKIE_KEY, sessionToken, sessionCookieOptions());

  emitSessionAdded(userId, serializeSessionForClient({ hashedSessionId, ...session }));

  if (notifyNewLogin) {
    await notifyUser({
      userId,
      event: "newDeviceLogin",
      email: ({ name, email }) => ({
        name: "newDeviceLogin",
        to: email,
        props: { name, deviceDetails: session.deviceDetails, geo: session.geo, signedInAt: session.createdAt },
      }),
      inApp: {
        title: "New sign-in to your account",
        message: `${formatDevice(session.deviceDetails)} · ${formatLocation(session.geo)}. If this wasn't you, sign it out from Devices in account settings.`,
        tone: "warning",
      },
    });
  }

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
      rootFolderId: dbUser.rootFolderId.toString(),
    };
    await cacheUser(user);
  }
  if (user.suspendedAt) return null;

  const revokedSessionIds = await revokeSessionsOverLimit(user._id, getUserLimits(user).maxSessions);
  if (revokedSessionIds.length) {
    emitSessionsRevoked(user._id, revokedSessionIds);
    return null;
  }

  const now = Date.now();
  const renewed = now - session.lastActivityAt > SESSION_ACTIVITY_THROTTLE;
  if (renewed) {
    session.lastActivityAt = now;
    await updateSessionActivity(hashedSessionId, session);
    await updateSessionExpiry(hashedSessionId);
  }

  return { session, user, renewed };
};
