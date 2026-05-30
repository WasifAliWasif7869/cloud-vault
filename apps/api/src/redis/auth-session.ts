import { SESSION_EXPIRY_TIME } from "../config/constants.js"
import { getGeoLocation } from "../lib/geo-location.js"
import { tryFn } from "../lib/global-functions.js"
import { redisClient } from "./index.js"

const generateSessionKey = (sessionId: string) => `user:session:${sessionId}`
const generateUserSessionsKey = (userId: string) => `user:sessions:${userId}`
export const createRedisSession = async ({
  sessionId,
  user,
  deviceDetails
}: Omit<SessionType, "geo">) => {
  const key = generateSessionKey(sessionId)
  const userSessionsKey = generateUserSessionsKey(user._id.toString())
  const geo = await getGeoLocation(deviceDetails.ip)
  const [err] = await tryFn(async () => {
    return await redisClient
      .multi()
      .set(key, JSON.stringify({ sessionId, user, deviceDetails, geo }), {
        expiration: { type: "PX", value: SESSION_EXPIRY_TIME }
      })
      .sAdd(userSessionsKey, key)
      .pExpire(userSessionsKey, SESSION_EXPIRY_TIME)
      .exec()
  })
  if (err) console.error(err)
}

export const revokeRedisSession = async ({
  sessionId,
  userId
}: {
  sessionId: string
  userId: string
}) => {
  const key = generateSessionKey(sessionId)
  const userSessionsKey = generateUserSessionsKey(userId)
  const [error, result] = await tryFn(async () => {
    return await redisClient
      .multi()
      .del(key)
      .sRem(userSessionsKey, generateSessionKey(sessionId))
      .exec()
  })
  if (error) console.error(error)
  console.log(result)
  return result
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
