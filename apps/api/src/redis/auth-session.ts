import { SESSION_EXPIRY_TIME } from "../config/constants.js"
import { tryFn } from "../lib/global-functions.js"
import { redisClient } from "./index.js"

export const createRedisSession = async ({
  sessionId,
  user,
  deviceDetails
}: SessionType) => {
  const key = `user:session:${sessionId}`
  const userSessionsKey = `user:sessions:${user._id}`
  const [err] = await tryFn(async () => {
    return await redisClient
      .multi()
      .set(key, JSON.stringify({ sessionId, user, deviceDetails }), {
        expiration: { type: "PX", value: SESSION_EXPIRY_TIME }
      })
      .sAdd(userSessionsKey, key)
      .expire(userSessionsKey, SESSION_EXPIRY_TIME)
      .exec()
  })
  if (err) console.error(err)
}

export const createRedisSessionDeviceDetails = async (
  userId: string,
  deviceData: Record<string, string>
) => {
  return await redisClient.set(userId, JSON.stringify(deviceData))
}

export const getSessionDetails = async (sessionId: string) => {
  const [err, result] = await tryFn(async () => {
    const resultString = await redisClient.get(`user:session:${sessionId}`)
    if (!resultString) return null
    return JSON.parse(resultString) as SessionType
  })
  if (err) return null
  return result
}
