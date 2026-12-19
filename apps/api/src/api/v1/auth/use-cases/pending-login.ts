import crypto from "node:crypto";
import UserModel from "../../../../db/models/user.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getUserLimits } from "../../../../lib/limits/index.js";
import { generateOTP, hashSessionToken } from "../../../../lib/session.js";
import { queueEmail } from "../../../../queues/send-email.js";
import { getUserSessions, revokeRedisSession } from "../../../../redis/auth-session.js";
import {
  consumePendingLoginCode,
  getPendingLogin,
  markPendingLoginVerified,
  type PendingLogin,
  storePendingLogin,
  storePendingLoginCode,
} from "../../../../redis/pending-login.js";
import { emitSessionsRevoked } from "../../../../types/socket.js";
import { serializeSessionForClient } from "../../profile/profile.serializer.js";
import { assertNotSuspended } from "../auth.shared.js";

const signInExpired = () => AppError.unauthorized("Your sign-in has expired. Please sign in again.");

const loadPendingLogin = async (pendingLoginId: string) => {
  const login = await getPendingLogin(pendingLoginId);
  if (!login) throw signInExpired();
  return login;
};

const loadVerifiedPendingLogin = async (pendingLoginId: string) => {
  const login = await loadPendingLogin(pendingLoginId);
  if (!login.verified) throw AppError.badRequest("Enter the code we emailed you first");
  return login;
};

const loadLoginUser = async (userId: string) => {
  const user = await UserModel.findById(userId).select("email subscription limitOverrides suspendedAt").lean();
  if (!user) throw signInExpired();
  assertNotSuspended(user);
  return user;
};

const getSessionAllowance = async (userId: string) => {
  const user = await loadLoginUser(userId);
  const limit = getUserLimits(user).maxSessions;
  const sessions = await getUserSessions(userId);
  return { limit, sessions, available: limit - sessions.length };
};

export const startPendingLogin = async (login: PendingLogin) => {
  const token = crypto.randomBytes(32).toString("hex");
  await storePendingLogin(hashSessionToken(token), login);
  return token;
};

export const sendSignInCode = async (pendingLoginId: string, email: string) => {
  const code = generateOTP();
  await storePendingLoginCode(pendingLoginId, code);
  await queueEmail({ name: "otpVerification", to: email, props: { otp: code } });
};

export const resendSignInCode = async (pendingLoginId: string) => {
  const login = await loadPendingLogin(pendingLoginId);
  if (login.verified) throw AppError.badRequest("This sign-in is already verified");
  const user = await loadLoginUser(login.userId);
  await sendSignInCode(pendingLoginId, user.email);
};

export const verifySignInCode = async (pendingLoginId: string, code: string) => {
  const login = await loadPendingLogin(pendingLoginId);
  if (login.verified) return login;

  const result = await consumePendingLoginCode(pendingLoginId, code);
  if (result === "locked") throw new AppError(429, "Too many attempts. Send a new code and try again.");
  if (result === "invalid") throw AppError.badRequest("That code is wrong or has expired");

  await markPendingLoginVerified(pendingLoginId, login);
  return { ...login, verified: true };
};

export const hasSessionRoom = async (userId: string) => (await getSessionAllowance(userId)).available > 0;

export const getPendingLoginSessions = async (pendingLoginId: string) => {
  const login = await loadVerifiedPendingLogin(pendingLoginId);
  const { limit, sessions } = await getSessionAllowance(login.userId);
  return {
    limit,
    sessions: sessions
      .map((session) => ({ ...serializeSessionForClient(session), isCurrentSession: false }))
      .sort((a, b) => b.lastActivityAt - a.lastActivityAt),
  };
};

export const freeSessionsForPendingLogin = async (pendingLoginId: string, sessionIds: string[]) => {
  const login = await loadVerifiedPendingLogin(pendingLoginId);
  const { sessions } = await getSessionAllowance(login.userId);
  const ownedSessionIds = new Set(sessions.map((session) => session.hashedSessionId));
  const revokedSessionIds = sessionIds.filter((sessionId) => ownedSessionIds.has(sessionId));

  for (const hashedSessionId of revokedSessionIds) {
    await revokeRedisSession({ hashedSessionId, userId: login.userId });
  }
  emitSessionsRevoked(login.userId, revokedSessionIds);

  const { available } = await getSessionAllowance(login.userId);
  if (available <= 0) {
    const remaining = 1 - available;
    throw new AppError(409, `Sign out of ${remaining} more ${remaining === 1 ? "device" : "devices"} to continue.`);
  }
  return login;
};
