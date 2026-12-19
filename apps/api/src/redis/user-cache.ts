import { USER_CACHE_EXPIRY_TIME } from "../config/constants.js";
import { tryFn } from "../lib/global-functions.js";
import { logger } from "../lib/logger.js";
import { redisClient } from "./index.js";

const generateUserKey = (userId: string) => `user:${userId}`;

export const getCachedUser = async (userId: string) => {
  const [err, result] = await tryFn(async () => {
    const cached = await redisClient.get(generateUserKey(userId));
    if (!cached) return null;
    return JSON.parse(cached) as AuthUserType;
  });
  if (err) {
    logger.error({ err, userId }, "Failed to read cached user");
    return null;
  }
  return result;
};

export const cacheUser = async (user: AuthUserType) => {
  const [err] = await tryFn(async () => {
    return await redisClient.set(generateUserKey(user._id), JSON.stringify(user), {
      expiration: { type: "PX", value: USER_CACHE_EXPIRY_TIME },
    });
  });
  if (err) logger.error({ err, userId: user._id }, "Failed to cache user");
};

export const invalidateCachedUser = async (userId: string) => {
  const [err] = await tryFn(async () => {
    return await redisClient.del(generateUserKey(userId));
  });
  if (err) logger.error({ err, userId }, "Failed to invalidate cached user");
};
