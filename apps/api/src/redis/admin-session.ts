import { OTP_EXPIRY_TIME } from "../config/constants.js";
import { redisClient } from "./index.js";

const ADMIN_VERIFICATION_TTL_SECONDS = 12 * 60 * 60;
const MAX_CODE_ATTEMPTS = 5;

const codeKey = (userId: string) => `admin-otp:${userId}`;
const attemptsKey = (userId: string) => `admin-otp-attempts:${userId}`;
const verifiedKey = (hashedSessionId: string) => `admin-verified:${hashedSessionId}`;

export const storeAdminCode = async (userId: string, code: string) => {
  await redisClient
    .multi()
    .set(codeKey(userId), code, { expiration: { type: "PX", value: OTP_EXPIRY_TIME } })
    .del(attemptsKey(userId))
    .exec();
};

export const consumeAdminCode = async (userId: string, code: string) => {
  const attempts = await redisClient.incr(attemptsKey(userId));
  if (attempts === 1) await redisClient.pExpire(attemptsKey(userId), OTP_EXPIRY_TIME);
  if (attempts > MAX_CODE_ATTEMPTS) return "locked" as const;

  const stored = await redisClient.get(codeKey(userId));
  if (!stored || stored !== code) return "invalid" as const;

  await redisClient.del([codeKey(userId), attemptsKey(userId)]);
  return "valid" as const;
};

export const markAdminSessionVerified = (hashedSessionId: string) =>
  redisClient.set(verifiedKey(hashedSessionId), "1", {
    expiration: { type: "EX", value: ADMIN_VERIFICATION_TTL_SECONDS },
  });

export const isAdminSessionVerified = async (hashedSessionId: string) =>
  (await redisClient.exists(verifiedKey(hashedSessionId))) === 1;

export const clearAdminSessionVerification = (hashedSessionId: string) => redisClient.del(verifiedKey(hashedSessionId));
