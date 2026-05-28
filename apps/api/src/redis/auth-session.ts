import type { SetOptions } from "redis"
import { redisClient } from "./index.js"
import { SESSION_EXPIRY_TIME } from "../config/constants.js"

export const createSession = async (
  userId: string,
  sessionId: string,
  options?: SetOptions
) => {
  return await redisClient.set(userId, sessionId, {
    expiration: { type: "PX", value: SESSION_EXPIRY_TIME },
    ...options
  })
}
