import { OTP_EXPIRY_TIME, SESSION_EXPIRY_TIME } from "../config/constants.js";
import { getGeoLocation } from "../lib/geo-location.js";
import { tryFn } from "../lib/global-functions.js";
import { redisClient } from "./index.js";

const generateSessionKey = (sessionId: string) => `user:session:${sessionId}`;
const generateUserSessionsKey = (userId: string) => `user:sessions:${userId}`;
export const createRedisSession = async ({ sessionId, user, deviceDetails }: Omit<SessionType, "geo">) => {
  const key = generateSessionKey(sessionId);
  const userSessionsKey = generateUserSessionsKey(user._id.toString());
  const geo = await getGeoLocation(deviceDetails.ip);
  const [err] = await tryFn(async () => {
    return await redisClient
      .multi()
      .set(key, JSON.stringify({ sessionId, user, deviceDetails, geo }), {
        expiration: { type: "PX", value: SESSION_EXPIRY_TIME },
      })
      .sAdd(userSessionsKey, key)
      .pExpire(userSessionsKey, SESSION_EXPIRY_TIME)
      .exec();
  });
  if (err) console.error(err);
};

export const revokeRedisSession = async ({ sessionId, userId }: { sessionId: string; userId: string }) => {
  const key = generateSessionKey(sessionId);
  const userSessionsKey = generateUserSessionsKey(userId);
  const [error, result] = await tryFn(async () => {
    return await redisClient.multi().del(key).sRem(userSessionsKey, generateSessionKey(sessionId)).exec();
  });
  if (error) console.error(error);
  return result;
};

export const getSessionDetails = async (sessionId: string) => {
  const [err, result] = await tryFn(async () => {
    const resultString = await redisClient.get(`user:session:${sessionId}`);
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

export const updateUserSubscriptionInRedis = async (
  userId: string,
  subscription: SessionType["user"]["subscription"],
) => {
  const sessionKeys = await redisClient.sMembers(generateUserSessionsKey(userId));
  for (const sessionKey of sessionKeys) {
    const [error] = await tryFn(async () => {
      const sessionString = await redisClient.get(sessionKey);
      if (!sessionString) return;
      const sessionJSON = JSON.parse(sessionString) as SessionType;
      sessionJSON.user.subscription = subscription;
      return await redisClient.set(sessionKey, JSON.stringify(sessionJSON), { expiration: "KEEPTTL" });
    });
    if (error) console.error(error);
  }
};

export const updateUserInRedis = async (sessionId: string, user: SessionType["user"]) => {
  const currentSessionKey = generateSessionKey(sessionId);
  const sessionString = await redisClient.get(currentSessionKey);
  if (!sessionString) return null;
  const [error, result] = await tryFn(async () => {
    const sessionJSON = JSON.parse(sessionString) as SessionType;
    sessionJSON.user = user;
    return await redisClient.set(currentSessionKey, JSON.stringify(sessionJSON));
  });
  if (error) return null;
  return result;
};
