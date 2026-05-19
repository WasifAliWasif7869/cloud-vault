import type { Request, Response } from "express"
import { config } from "../../../config/index.js"
import {
  getRedirectUrl,
  getToken,
  verifyAndGetDetails
} from "../../../lib/google-auth.js"
import userModel, { type UserModelType } from "../../../db/models/user.model.js"
import { PROVIDERS, SESSION_ID_COOKIE_KEY } from "../../../config/constants.js"
import { generateSessionId } from "../../../lib/session.js"

export const googleLoginHandler = (_req: Request, res: Response): void => {
  const url = getRedirectUrl()
  res.json({ success: true, message: "URL generated successfully!", url })
}

export const googleLoginCallbackHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { code } = req.query as { code?: string }
  if (!code) {
    return res.badRequest("Missing authorization code")
  }

  const tokens = await getToken(code)
  if (!tokens?.id_token) {
    return res.unauthorized("Failed to exchange authorization code")
  }

  const userInfo = (await verifyAndGetDetails(tokens.id_token))?.getPayload()
  if (!userInfo?.email) {
    return res.unauthorized("Failed to exchange authorization code")
  }

  const newUserObj: Partial<UserModelType> = {
    name: userInfo.name || "",
    email: userInfo?.email,
    providerUserId: userInfo.sub,
    provider: PROVIDERS.GOOGLE
  }
  const user = await userModel.findOneAndUpdate(
    { email: userInfo.email },
    { $setOnInsert: newUserObj },
    { upsert: true, new: true, lean: true }
  )
  const sessionId = generateSessionId(user?._id.toString() || "")

  res.cookie(SESSION_ID_COOKIE_KEY, sessionId, {
    httpOnly: true,
    sameSite: "strict"
  })
  res.redirect(`${config.frontendBaseUrl}/`)
}
