import type { Request, Response } from "express"
import { revokeRedisSession } from "../../../redis/auth-session.js"
import { SESSION_ID_COOKIE_KEY } from "../../../config/constants.js"

export const getUserInfo = async (req: Request, res: Response) => {
  return res.ok({
    message: "Profile Fetched Successfully!!",
    user: req.user
  })
}

export const logoutUser = async (req: Request, res: Response) => {
  const sessionId = req.sessionId
  const userId = req.user._id.toString()
  const result = await revokeRedisSession({ sessionId, userId })
  if (!result) {
    return res.internalServerError("Something went wrong while logging out")
  }
  res.clearCookie(SESSION_ID_COOKIE_KEY)
  return res.ok({
    message: "Logout Successfully!!"
  })
}
