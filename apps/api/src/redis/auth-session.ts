import { OTP_EXPIRY_TIME, SESSION_EXPIRY_TIME } from "../config/constants.js";
import { getGeoLocation } from "../lib/geo-location.js";
import { tryFn } from "../lib/global-functions.js";
import { redisClient } from "./index.js";

const generateSessionKey = (hashedSessionId: string) => `session:${hashedSessionId}`;
const generateUserSessionsKey = (userId: string) => `userSessions:${userId}`;

export const getUserSessionIds = async (userId: string) => {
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
    console.error(err);
    return [];
  }
  return liveSessionIds;
};

export const createRedisSession = async ({
  hashedSessionId,
  userId,
  deviceDetails,
}: Omit<SessionType, "geo"> & { hashedSessionId: string }) => {
  const key = generateSessionKey(hashedSessionId);
  const userSessionsKey = generateUserSessionsKey(userId);
  const geo = await getGeoLocation(deviceDetails.ip);
  const session: SessionType = { userId, deviceDetails, geo };
  const [err] = await tryFn(async () => {
    return await redisClient
      .multi()
      .set(key, JSON.stringify(session), {
        expiration: { type: "PX", value: SESSION_EXPIRY_TIME },
      })
      .sAdd(userSessionsKey, hashedSessionId)
      .exec();
  });
  if (err) {
    console.error(err);
    return false;
  }
  await getUserSessionIds(userId);
  return true;
};

export const revokeRedisSession = async ({ hashedSessionId, userId }: { hashedSessionId: string; userId: string }) => {
  const key = generateSessionKey(hashedSessionId);
  const userSessionsKey = generateUserSessionsKey(userId);
  const [error, result] = await tryFn(async () => {
    return await redisClient.multi().del(key).sRem(userSessionsKey, hashedSessionId).exec();
  });
  if (error) console.error(error);
  await getUserSessionIds(userId);
  return result;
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
