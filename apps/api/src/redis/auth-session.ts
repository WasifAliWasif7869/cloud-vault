import { OTP_EXPIRY_TIME } from "../config/constants.js";
import { getGeoLocation } from "../lib/geo-location.js";
import { tryFn } from "../lib/global-functions.js";
import { logger } from "../lib/logger.js";
import { getSessionLifetime } from "../lib/session.js";
import { redisClient } from "./index.js";

const generateSessionKey = (hashedSessionId: string) => `session:${hashedSessionId}`;
const generateUserSessionsKey = (userId: string) => `userSessions:${userId}`;

const getUserSessionIds = async (userId: string) => {
  const userSessionsKey = generateUserSessionsKey(userId);
  const [err, liveSessionIds] = await tryFn(async () => {
    const sessionIds = await redisClient.sMembers(userSessionsKey);
    if (!sessionIds.length) return [];

    const existsFlags = await Promise.all(
      sessionIds.map((sessionId) => redisClient.exists(generateSessionKey(sessionId))),
    );

    const staleSessionIds = sessionIds.filter((_, index) => existsFlags[index] === 0);
    if (staleSessionIds.length) {
      await redisClient.sRem(userSessionsKey, staleSessionIds);
    }
    return sessionIds.filter((_, index) => existsFlags[index] !== 0);
  });
  if (err) {
    logger.error({ err }, "Failed to list live sessions");
    return [];
  }
  return liveSessionIds;
};

export const createRedisSession = async ({
  hashedSessionId,
  userId,
  deviceDetails,
}: Omit<SessionType, "geo" | "createdAt" | "lastActivityAt"> & { hashedSessionId: string }) => {
  const key = generateSessionKey(hashedSessionId);
  const userSessionsKey = generateUserSessionsKey(userId);
  const geo = await getGeoLocation(deviceDetails.ip);
  const now = Date.now();
  const session: SessionType = { userId, deviceDetails, geo, createdAt: now, lastActivityAt: now };
  const [err] = await tryFn(async () => {
    return await redisClient
      .multi()
      .set(key, JSON.stringify(session), {
        expiration: { type: "PX", value: getSessionLifetime() },
      })
      .sAdd(userSessionsKey, hashedSessionId)
      .exec();
  });
  if (err) {
    logger.error({ err }, "Failed to create session");
    return null;
  }
  await getUserSessionIds(userId);
  return session;
};

export const revokeRedisSession = async ({ hashedSessionId, userId }: { hashedSessionId: string; userId: string }) => {
  const key = generateSessionKey(hashedSessionId);
  const userSessionsKey = generateUserSessionsKey(userId);
  const [error, result] = await tryFn(async () => {
    return await redisClient.multi().del(key).sRem(userSessionsKey, hashedSessionId).exec();
  });
  if (error) logger.error({ err: error, userId }, "Failed to revoke session");
  await getUserSessionIds(userId);
  return result;
};

export const revokeAllRedisSessions = async (userId: string, currentSessionId: string) => {
  const sessionIds = await getUserSessionIds(userId);
  const revokableSessionIds = sessionIds.filter((sessionId) => sessionId !== currentSessionId);
  if (!revokableSessionIds.length) return [];

  const userSessionsKey = generateUserSessionsKey(userId);
  const [error] = await tryFn(async () => {
    const multi = redisClient.multi();
    for (const sessionId of revokableSessionIds) {
      multi.del(generateSessionKey(sessionId));
    }
    return await multi.sRem(userSessionsKey, revokableSessionIds).exec();
  });
  if (error) {
    logger.error({ err: error, userId }, "Failed to revoke sessions");
    return null;
  }
  return revokableSessionIds;
};

export const revokeSessionsOverLimit = async (userId: string, limit: number) => {
  const [err, count] = await tryFn(() => redisClient.sCard(generateUserSessionsKey(userId)));
  if (err || count <= limit) return [];

  const sessionIds = await getUserSessionIds(userId);
  if (sessionIds.length <= limit) return [];

  logger.warn({ userId, sessions: sessionIds.length, limit }, "Signed-in devices over the plan limit, signing out all");
  return (await revokeAllRedisSessions(userId, "")) ?? [];
};

export const updateSessionActivity = async (hashedSessionId: string, session: SessionType) => {
  const [err] = await tryFn(async () => {
    return await redisClient.set(generateSessionKey(hashedSessionId), JSON.stringify(session), {
      expiration: "KEEPTTL",
    });
  });
  if (err) logger.error({ err }, "Failed to update session activity");
};

export const updateSessionExpiry = async (hashedSessionId: string) => {
  const [err] = await tryFn(() =>
    redisClient.expire(generateSessionKey(hashedSessionId), Math.round(getSessionLifetime() / 1000)),
  );
  if (err) logger.error({ err }, "Failed to update session expiry");
};
export const getUserSessions = async (userId: string) => {
  const sessionIds = await getUserSessionIds(userId);
  if (!sessionIds.length) return [];

  const [err, sessions] = await tryFn(async () => {
    const sessionStrings = await redisClient.mGet(sessionIds.map(generateSessionKey));
    return sessionIds.flatMap((hashedSessionId, index) => {
      const sessionString = sessionStrings[index];
      if (!sessionString) return [];
      return [{ hashedSessionId, ...(JSON.parse(sessionString) as SessionType) }];
    });
  });
  if (err) {
    logger.error({ err, userId }, "Failed to get user sessions");
    return [];
  }
  return sessions;
};

export const getSessionDetails = async (hashedSessionId: string) => {
  const [err, result] = await tryFn(async () => {
    const resultString = await redisClient.get(generateSessionKey(hashedSessionId));
    if (!resultString) return null;
    return JSON.parse(resultString) as SessionType;
  });
  if (err) return null;
  return result;
};

export const createOTPInRedis = async (email: string, otp: string) => {
  const key = `otp:${email}`;
  return await redisClient.set(key, otp, {
    expiration: { type: "PX", value: OTP_EXPIRY_TIME },
  });
};

export const verifyEmailOTP = async (email: string, otp: string) => {
  const key = `otp:${email}`;
  const result = await redisClient.get(key);
  if (!result) return false;
  const isValidOTP = result === otp;
  if (isValidOTP) {
    await redisClient.del(key);
    return true;
  }
  return false;
};
